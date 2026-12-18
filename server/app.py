from flask import Flask, request, jsonify
from pydantic import ValidationError
from werkzeug.exceptions import HTTPException
from .config import settings
from .auth import FirebaseVerifier, InvalidIdentity, AuthUnavailable
from .quota import PostgresQuota, QuotaExceeded, QuotaUnavailable
from .schemas import ExplanationRequest
from .tutor import GeminiTutor, ProviderUnavailable

def create_app(overrides=None, verifier=None, tutor=None):
    app = Flask(__name__)
    app.config.update(settings())
    if overrides:
        app.config.update(overrides)
    verifier = verifier or FirebaseVerifier(app.config['FIREBASE_PROJECT_ID'])
    if tutor is None:
        quota = PostgresQuota(app.config['DATABASE_URL'], app.config['USER_DAILY_LIMIT'],
            app.config['GLOBAL_DAILY_LIMIT'], app.config['USER_MINUTE_LIMIT'])
        tutor = GeminiTutor(app.config['GEMINI_API_KEY'], app.config['GEMINI_MODEL'], quota)

    def identity():
        header = request.headers.get('Authorization','')
        if not header.startswith('Bearer ') or len(header)>8192:
            raise InvalidIdentity()
        return verifier.verify(header[7:])

    @app.get('/api/health')
    def health():
        return jsonify(status='ok', service='darwin')

    @app.get('/api/session')
    def session():
        identity()
        return jsonify(dailyLimit=app.config['USER_DAILY_LIMIT'], maxQuestionLength=2000)

    @app.post('/api/explain')
    def explain():
        uid = identity()
        if not request.is_json:
            return error('INVALID_INPUT','Send a JSON question.',400)
        try:
            data = ExplanationRequest.model_validate(request.get_json())
        except ValidationError:
            return error('INVALID_INPUT','Check the question, learner profile, and conversation length.',400)
        result = tutor.explain(uid, data)
        return jsonify(result)

    def error(code, message, status):
        response = jsonify(error={'code':code,'message':message})
        response.status_code = status
        if status == 429:
            response.headers['Retry-After'] = '60'
        return response

    @app.errorhandler(InvalidIdentity)
    def invalid_identity(_):
        return error('UNAUTHENTICATED','Sign in to ask Darwin a question.',401)

    @app.errorhandler(AuthUnavailable)
    def auth_unavailable(_):
        return error('AUTH_UNAVAILABLE','Sign-in verification is temporarily unavailable. Try again shortly.',503)

    @app.errorhandler(QuotaExceeded)
    def limited(_):
        return error('USAGE_LIMIT','Darwin’s usage limit has been reached. Please try again later.',429)

    @app.errorhandler(QuotaUnavailable)
    def quota_unavailable(_):
        return error('SERVICE_UNAVAILABLE','Darwin is temporarily unavailable. Your question is still here.',503)

    @app.errorhandler(ProviderUnavailable)
    def provider_unavailable(_):
        return error('AI_UNAVAILABLE','Darwin couldn’t generate an explanation right now. Your question is saved in the composer; try again shortly.',503)

    @app.errorhandler(HTTPException)
    def http_error(exc):
        return error('REQUEST_REJECTED','That request could not be processed.',exc.code or 400)

    @app.errorhandler(Exception)
    def unexpected(_):
        # Never serialize exceptions: upstream request objects may hold credentials.
        return error('INTERNAL_ERROR','Something went wrong. Please try again shortly.',500)

    @app.after_request
    def headers(response):
        response.headers['Cache-Control']='no-store'
        response.headers['X-Content-Type-Options']='nosniff'
        response.headers['Referrer-Policy']='no-referrer'
        response.headers['X-Frame-Options']='DENY'
        return response
    return app
