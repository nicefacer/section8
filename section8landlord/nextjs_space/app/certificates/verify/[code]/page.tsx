import { CertificateVerificationClient } from './verification-client'

export default function CertificateVerificationPage({ params }: { params: { code: string } }) {
  return <CertificateVerificationClient code={params.code} />
}
