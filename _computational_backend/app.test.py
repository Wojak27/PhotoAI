import unittest
import os
from unittest.mock import patch
from app import app  # Import the Flask app instance

# TODO: load environment variables so that the test works

class TestMyFlaskApp(unittest.TestCase):
    @patch.dict(os.environ, {'FIREBASE_PROJECT_ID': 'my_project_id'})
    def test_index(self):
        tester = app.test_client(self)
        response = tester.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertIn(b'Welcome to my Flask app!', response.data)

if __name__ == '__main__':
    unittest.main()