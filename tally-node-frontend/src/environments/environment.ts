export const environment = {
  production: false,

  APIUrl: 'http://localhost:3300/api',
  // SocketUrl: 'http://192.168.1.123:3301',
  // APIUrl: 'http://15.207.159.131:3300/api',
  SocketUrl: 'http://15.207.159.131:3301',
  uploadsUrl: 'http://15.207.159.131:3300',
  ChatBotUrl: 'http://15.207.159.131:8001',
  reCAPTCHA: {
    siteKey: '6LfZLgUrAAAAALPLTz2S2EL30fW08buDiDZPVn-b'
  },
  userTypes: {
    BUSINESS_OWNER: 'Business Owner',
    ACCOUNTING_FIRM: 'Accounting Firm',
    ACCOUNTANT: 'Accountant',
    BUSINESS_USER: 'Business User',
    SUPER_ADMIN: 'Super Admin',
    USER: 'User'
  },
  RazorPayAppId: 'rzp_test_aQ8msqtDFEsJYQ',
  DEFAULT_TIMEOUT: 5 * 1000,

  DEFAULT_CURRENCY_CODE: '₹',
  DEFAULT_VALUE: 'en-IN',

  EXE_FILE_PATH: 'https://acco-tally-exe.s3.ap-south-1.amazonaws.com/Accomation_development.exe',
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
    measurementId: ''
  }
};
