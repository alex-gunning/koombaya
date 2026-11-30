import sshpk from 'sshpk';
import type { SignedMessage } from './signMessage';

export const verifyMessage = ({ message, publicKeySsh, signatureBase64 }: SignedMessage) => {
  try {
    const key = sshpk.parseKey(publicKeySsh, 'ssh');
    const signature = sshpk.parseSignature(Buffer.from(signatureBase64, 'base64'), key.type, 'asn1');

    const verifier = key.createVerify();
    verifier.update(Buffer.from(message));
    return verifier.verify(signature);
  } catch {
    return false;
  }
}
