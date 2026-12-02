import { Client } from 'sshpk-agent';

export type SignedMessage = {
  message: string;
  publicKeySsh: string;
  signatureBase64: string;
};

export const signMessage = (message: string): Promise<SignedMessage> => {
  // Uses SSH keychain for now. Can be switched later for OS-dependent biometrics.
  return new Promise<SignedMessage>((resolve, reject) => {
    const client = new Client();
    client.on('error', reject);

    client.listKeys((err, keys) => {
      if (err || !keys.length) {
        return reject(err || new Error('No keys found on OS SSH agent'));
      }

      // Just use first key if multiple found
      const key = keys.find(k => k.type === 'ed25519') || keys[0]; // Just use first key if multiple found

      client.sign(key, Buffer.from(message), (signErr: any, signature: any ) => {
        if (signErr) return reject(signErr);

        resolve({
          message,
          publicKeySsh: key.toString('ssh').split(' ').slice(0,2).join(' '),
          signatureBase64: signature.toBuffer().toString('base64')
        });
      });
    });
  });
}
