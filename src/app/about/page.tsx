import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'About MyStack.',
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-8">About MyStack.</h1>
      
      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6">
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Our Mission</h2>
          <p>
            MyStack. is dedicated to helping developers, creators, and professionals discover the 
            best tools, hardware, and software for their workflows. We curate high-quality setups 
            and product recommendations that are validated by actual shipping and real-world usage.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">What We Do</h2>
          <p>
            Finding the right tools can be overwhelming. We cut through the noise by categorizing 
            and presenting carefully selected products that enhance productivity and creativity. 
            Whether you&apos;re looking to upgrade your desk setup, find the perfect mechanical 
            keyboard, or discover a new productivity app, MyStack. is your guide.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Affiliate Disclosure</h2>
          <p>
            To keep MyStack. running, we participate in various affiliate marketing programs. 
            This means we may earn a commission when you purchase products through our links, 
            at no additional cost to you. We only recommend products that we believe provide 
            genuine value.
          </p>
        </section>
      </div>
    </div>
  )
}
