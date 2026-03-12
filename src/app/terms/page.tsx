import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of Service for MyStack.',
}

export default function TermsOfServicePage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
      
      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6">
        <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. Terms</h2>
          <p>
            By accessing the website at MyStack., you are agreeing to be bound by these terms of service, 
            all applicable laws and regulations, and agree that you are responsible for compliance with any 
            applicable local laws. If you do not agree with any of these terms, you are prohibited from 
            using or accessing this site. The materials contained in this website are protected by applicable 
            copyright and trademark law.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">2. Use License</h2>
          <p>
            Permission is granted to temporarily download one copy of the materials (information or software) on 
            MyStack.&apos;s website for personal, non-commercial transitory viewing only. This is the grant of a 
            license, not a transfer of title, and under this license you may not:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li>modify or copy the materials;</li>
            <li>use the materials for any commercial purpose, or for any public display (commercial or non-commercial);</li>
            <li>attempt to decompile or reverse engineer any software contained on MyStack.&apos;s website;</li>
            <li>remove any copyright or other proprietary notations from the materials; or</li>
            <li>transfer the materials to another person or &quot;mirror&quot; the materials on any other server.</li>
          </ul>
          <p className="mt-4">
            This license shall automatically terminate if you violate any of these restrictions and may be terminated 
            by MyStack. at any time. Upon terminating your viewing of these materials or upon the termination of this 
            license, you must destroy any downloaded materials in your possession whether in electronic or printed format.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">3. Disclaimer</h2>
          <p>
            The materials on MyStack.&apos;s website are provided on an &apos;as is&apos; basis. MyStack. makes no 
            warranties, expressed or implied, and hereby disclaims and negates all other warranties including, 
            without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, 
            or non-infringement of intellectual property or other violation of rights.
          </p>
          <p>
            Further, MyStack. does not warrant or make any representations concerning the accuracy, likely results, 
            or reliability of the use of the materials on its website or otherwise relating to such materials or on 
            any sites linked to this site.
          </p>
        </section>
        
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">4. Limitations</h2>
          <p>
            In no event shall MyStack. or its suppliers be liable for any damages (including, without limitation, 
            damages for loss of data or profit, or due to business interruption) arising out of the use or inability 
            to use the materials on MyStack.&apos;s website, even if MyStack. or a MyStack. authorized representative 
            has been notified orally or in writing of the possibility of such damage. Because some jurisdictions do 
            not allow limitations on implied warranties, or limitations of liability for consequential or incidental 
            damages, these limitations may not apply to you.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">5. Accuracy of materials</h2>
          <p>
            The materials appearing on MyStack.&apos;s website could include technical, typographical, or photographic 
            errors. MyStack. does not warrant that any of the materials on its website are accurate, complete or current. 
            MyStack. may make changes to the materials contained on its website at any time without notice. However 
            MyStack. does not make any commitment to update the materials.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">6. Links</h2>
          <p>
            MyStack. has not reviewed all of the sites linked to its website and is not responsible for the contents 
            of any such linked site. The inclusion of any link does not imply endorsement by MyStack. of the site. 
            Use of any such linked website is at the user&apos;s own risk.
          </p>
        </section>
      </div>
    </div>
  )
}
