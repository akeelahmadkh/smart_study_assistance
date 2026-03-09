// backend/config/keys.js
const API_KEYS = [
  // Account 01 keys
  'AIzaSyCM1k4g7Ysvrp7lcYj-oypKYE_PT4R8T-A', // project01
  'AIzaSyAWr8e8ansiJXr031J8EdlWdo773VqU7q8', // project2
  'AIzaSyBzMYtceKipE1LhwUa8OrpYx7gpIFMnAh8', // project3
  'AIzaSyAfVKktD6_vGnzNFQLM4JfOFcHJHwLkS04', // project4
  'AIzaSyCsSHh6UY70zNa7oWjXzumhaUmRuMcD7TE', // project5
  'AIzaSyDBe-1vqPLsOJSl6ZvSkonlgKtpza_cP3c', // project6
  'AIzaSyB6Tdq-o4_hExFGtpuSfLntfJTxHRThvrU', // project7
  'AIzaSyAIp9Dy_3GdmRcRmOt-4sS3c4xJyPrPCo0y', // project8
  'AIzaSyCgk_CYIFax5OUy1OpPpCHtcDGvlC2jBHM', // project9
  'AIzaSyBAKzCLffJxbQzOqnVZmPUpHjkdPibVjAk', // project10
  
  // Account 02 keys
  'AIzaSyCwDxkEuBfQgKGKObMvnJmtWyf5GzB7-Xk', // project1
  'AIzaSyDVHy_T8Z_tz5U7SUBrrJNY03usBhuI_BE', // project2
  'AIzaSyBPaW85CeKnty1kjSp6gXlJzaWfe0Hez5E', // project3
  'AIzaSyB-SSs1ThUVC9lFdxvMStOQrfma4wUvrt4', // project4
  'AIzaSyCfvRAmeA8rlBbkW1_Obot9qTnWMJuPTp8', // project5
  'AIzaSyDUQLIt6erRBA7Oz4yAnO5918ugq9B9Dqg', // project6
  'AIzaSyByCbxUP_uBsQE1yGZVB9xBtlxLq-k92Ag', // project7
  'AIzaSyAyfX2kCii8OAVBjono-P-DMmO08Jm-Xi8', // project8
  'AIzaSyD718_etgPlViC2gNNui0yw_l--0jB0-XI', // project9
  'AIzaSyDCcooiLbWquxOe6N2DRbo7g0lKCgCa4D4', // project10
];

let currentIndex = 0;

function getNextKey() {
  const key = API_KEYS[currentIndex];
  currentIndex = (currentIndex + 1) % API_KEYS.length;
  return key;
}

// ✅ EXPORT BOTH the array AND the function
module.exports = { 
  API_KEYS,  // Export the array
  getNextKey // Export the function
};