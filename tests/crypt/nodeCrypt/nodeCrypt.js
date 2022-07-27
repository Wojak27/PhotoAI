const crypto = require('crypto');
const hash = crypto.createHmac('sha256', "2OJB:#bc{8yNIUq");

const encryptValue = (message) => {
    let data = hash.update(message).digest('base64');
    data = data.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

    if (data) {
        console.log(data.toString('hex'));
        return data
        // Prints:
        //  6a2da20943931e9834fc12cfe5bb47bbd9ae43489a30726962b576f4e3993e50
    }else{
        return null;
    }
};
encryptValue("karol")