const axios = require('axios');

async function sendWhatsAppMessage(phone, message) {
    try {
        if (!phone) {
            console.warn('WhatsApp Warning: No phone number provided for message');
            return false;
        }

        // 1. Clean phone number
        let cleanPhone = phone.replace(/\D/g, '');
        
        // Ensure Egyptian phone numbers have the country code if they start with 01
        if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
            cleanPhone = '2' + cleanPhone;
        }

        // 2. Build API configurations from environment variables
        const instanceId = process.env.ULTRAMSG_INSTANCE;
        const token = process.env.ULTRAMSG_TOKEN;

        // 3. Send via UltraMsg if configured, otherwise Simulate
        if (instanceId && token && !token.includes('your_token')) {
            const url = `https://api.ultramsg.com/${instanceId}/messages/chat`;
            const params = {
                "token": token,
                "to": cleanPhone,
                "body": message
            };
            
            await axios.post(url, params);
            console.log(`[WhatsApp API] Message sent successfully to ${cleanPhone}`);
            return true;
        } else {
            // Simulation Mode (Default)
            console.log(`[WhatsApp Simulation] To: ${cleanPhone}`);
            console.log(`[WhatsApp Message]: ${message}`);
            return true;
        }
    } catch (error) {
        console.error('WhatsApp Error:', error.response ? error.response.data : error.message);
        return false;
    }
}

module.exports = { sendWhatsAppMessage };
