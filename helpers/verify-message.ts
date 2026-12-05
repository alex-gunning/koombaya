import sshpk from 'sshpk';
import type { SignedMessage } from './sign-message';

export const verifyMessage = ({ message, signatureBase64 }: SignedMessage, publicKeySsh: string) => {
  try {
    const key = sshpk.parseKey(publicKeySsh, 'ssh');
    const signature = sshpk.parseSignature(Buffer.from(signatureBase64, 'base64'), key.type as sshpk.AlgorithmType, 'asn1');

    const verifier = key.createVerify();
    verifier.update(Buffer.from(message));
    return verifier.verify(signature);
  } catch {
    return false;
  }
}
