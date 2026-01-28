const axios = require('axios');

/**
 * Get public IP address
 */
async function getPublicIP() {
    try {
        const response = await axios.get('https://api.ipify.org?format=json', { timeout: 3000 });
        return response.data.ip;
    } catch (error) {
        return 'Unable to fetch';
    }
}

module.exports = {
    getPublicIP
};
