import json
import jwt
import urllib
from werkzeug.wrappers import Request, Response, ResponseStream
from util.constants import *
from firebase_admin import auth

class middleware():
    '''
    Simple WSGI middleware
    '''

    def __init__(self, appW, app):
        self.appW = appW
        self.app = app

    def __call__(self, environ, start_response):
        req = Request(environ)
        self.app.logger.info('Check header ')
        self.app.logger.info(req.headers);
        if req.headers['Authorization'] and  'Bearer ' in req.headers['Authorization']:
            self.app.logger.info('Found "Authorization" header');
        # Read the ID Token from the Authorization header.
        idToken = req.headers['Authorization'].split('Bearer ')[1];

        try:
            #will throw error if not valid
            decodedToken = auth.verify_id_token(idToken)
            self.app.logger.info('Token validated');
            self.app.logger.info(decodedToken);
            ## Check if the user is authorized # All users that can be authenticated by the Firebase Auth API are authorized.
            # try:
            #     # TODO: check if user exists in DB
            #     user = auth.get_user(decodedToken.get('user_id'))
            #     self.app.logger.info('Successfully fetched user data: {0}'.format(user.user_id))
            # except:
            #     self.app.logger.info('User not found in DB');
            #     res = Response(u'Authorization failed, user not found', status=401)
            #     return res(environ, start_response)
        except:
            self.app.logger.info('Invalid token');
            res = Response(u'Authorization failed', status=401)
            return res(environ, start_response)
        if decodedToken.get('provider_id') == 'anonymous':
            # Delete the user so that the user is forced to re-login.
            auth.delete_user(decodedToken['user_id'])
            
        return self.appW(environ, start_response)