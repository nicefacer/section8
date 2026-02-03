import { CertificateVerificationClient } from './verification-client'

export default async function CertificateVerificationPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  return <CertificateVerificationClient code={code} />
}
