import {GoogleAuth} from 'google-auth-library';

const auth = new GoogleAuth({
  keyFile: './gemini-service-account.json',  
  scopes: ['https://www.googleapis.com/auth/cloud-platform'],
});

export default auth;
