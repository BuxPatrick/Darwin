import jwt

class AuthUnavailable(Exception):
    pass

class InvalidIdentity(Exception):
    pass

class FirebaseVerifier:
    def __init__(self, project_id):
        self.project_id = project_id
        self.jwks = jwt.PyJWKClient(
            'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
            cache_jwk_set=True, lifespan=3600, timeout=5,
        )

    def verify(self, token):
        if not self.project_id:
            raise AuthUnavailable()
        try:
            key = self.jwks.get_signing_key_from_jwt(token)
            claims = jwt.decode(token, key.key, algorithms=['RS256'],
                audience=self.project_id,
                issuer=f'https://securetoken.google.com/{self.project_id}',
                options={'require': ['exp', 'iat', 'sub', 'aud', 'iss']})
            uid = claims.get('sub')
            if not isinstance(uid, str) or not 1 <= len(uid) <= 128:
                raise InvalidIdentity()
            return uid
        except jwt.PyJWKClientConnectionError:
            raise AuthUnavailable() from None
        except (jwt.PyJWTError, ValueError, TypeError):
            raise InvalidIdentity() from None
