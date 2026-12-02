import axios from 'axios';

const mimsmsClient = axios.create({
  baseURL: 'https://api.mimsms.com',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * অভিভাবক বা নির্দিষ্ট নম্বরে SMS পাঠানোর ফাংশন
 * @param {string} mobileNumber - যেমন "8801XXXXXXXXX"
 * @param {string} message - পাঠানোর মেসেজ
 */
export async function sendSMS(mobileNumber, message) {
  try {
    // ডকুমেন্টেশনের SendSMS (POST) সেকশন অনুযায়ী পাথ ও প্যারামিটার মিলিয়ে নিন
    const response = await mimsmsClient.post('/api/V2/SendSMS', {
      apiKey: process.env.MIMSMS_API_KEY,
      userName: process.env.MIMSMS_USERNAME,
      senderName: process.env.MIMSMS_SENDER_NAME,
      mobileNumber,
      message,
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
    };
  }
}

/**
 * অ্যাকাউন্টের বর্তমান ব্যালেন্স চেক করার ফাংশন (ডকুমেন্টেশন অনুযায়ী)
 */
export async function checkBalance() {
  try {
    const response = await mimsmsClient.post('/api/V2/BalanceCheck', {
      userName: process.env.MIMSMS_USERNAME,
      apiKey: process.env.MIMSMS_API_KEY,
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
    };
  }
}