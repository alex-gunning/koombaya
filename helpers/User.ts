import { Key } from 'sshpk';
import { Client } from 'sshpk-agent';

export const getPrimaryIdentity = async (): Promise<Key> => {
  return new Promise<Key>((resolve, reject) => {
    const client = new Client();
    client.on('error', reject);

    client.listKeys((err, keys) => {
      if (err || !keys.length) {
        return reject(err || new Error('No keys found on OS SSH agent'));
      }

      // Just use first key if multiple found
      const key = keys.find(k => k.type === 'ed25519') || keys[0]; // Just use first key if multiple found
      resolve(key);
    })
  })
}

export const stripSshPii = (identity: Key) => identity.toString('ssh').split(' ').slice(0,2).join(' ')
