import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for MyStack.',
}

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
      
      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6">
        <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. Introduction</h2>
          <p>
            Welcome to MyStack. We respect your privacy and are committed to protecting your personal data. 
            This privacy policy will inform you as to how we look after your personal data when you visit our 
            website (regardless of where you visit it from) and tell you about your privacy rights and how the 
            law protects you.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">2. The Data We Collect About You</h2>
          <p>
            Personal data, or personal information, means any information about an individual from which that 
            person can be identified. It does not include data where the identity has been removed (anonymous data).
          </p>
          <p>We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:</p>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li><strong>Identity Data</strong> includes first name, last name, username or similar identifier.</li>
            <li><strong>Contact Data</strong> includes email address.</li>
            <li><strong>Technical Data</strong> includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, browser plug-in types and versions, operating system and platform, and other technology on the devices you use to access this website.</li>
            <li><strong>Usage Data</strong> includes information about how you use our website, products and services.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">3. Third-party Links</h2>
          <p>
            This website may include links to third-party websites, plug-ins and applications. Clicking on those 
            links or enabling those connections may allow third parties to collect or share data about you. We 
            do not control these third-party websites and are not responsible for their privacy statements. 
            When you leave our website, we encourage you to read the privacy policy of every website you visit.
          </p>
        </section>
        
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">4. Google AdSense</h2>
          <p>
            We use Google AdSense to display ads on some of our pages. Google, as a third-party vendor, uses cookies 
            to serve ads on our site. Google&apos;s use of the DART cookie enables it to serve ads to our users based 
            on previous visits to our site and other sites on the Internet. Users may opt-out of the use of the DART 
            cookie by visiting the Google Ad and Content Network privacy policy.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">5. Contact Us</h2>
          <p>
            If you have any questions about this privacy policy or our privacy practices, please contact us.
          </p>
        </section>
      </div>
    </div>
  )
}
