export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-24">
      <div className="max-w-5xl w-full">
        <h1 className="text-6xl font-bold text-center mb-8">
          Full-Stack Blog Platform
        </h1>

        <div className="text-center mb-12">
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-4">
            A modern blog platform built with Next.js, Express, and Prisma
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 border rounded-lg border-gray-300 dark:border-gray-700">
            <h2 className="text-2xl font-semibold mb-3">🎨 Next.js Frontend</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Modern React framework with server-side rendering and static site
              generation
            </p>
          </div>

          <div className="p-6 border rounded-lg border-gray-300 dark:border-gray-700">
            <h2 className="text-2xl font-semibold mb-3">⚡ Express Backend</h2>
            <p className="text-gray-600 dark:text-gray-400">
              RESTful API built with Express and TypeScript
            </p>
          </div>

          <div className="p-6 border rounded-lg border-gray-300 dark:border-gray-700">
            <h2 className="text-2xl font-semibold mb-3">🗄️ Prisma ORM</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Type-safe database client with migrations and seeding
            </p>
          </div>

          <div className="p-6 border rounded-lg border-gray-300 dark:border-gray-700">
            <h2 className="text-2xl font-semibold mb-3">👥 User Management</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Multi-tier user system with roles and permissions
            </p>
          </div>

          <div className="p-6 border rounded-lg border-gray-300 dark:border-gray-700">
            <h2 className="text-2xl font-semibold mb-3">📝 Blog System</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Full-featured blog with categories, comments, and premium content
            </p>
          </div>

          <div className="p-6 border rounded-lg border-gray-300 dark:border-gray-700">
            <h2 className="text-2xl font-semibold mb-3">💎 Premium Access</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Subscription management and premium content access control
            </p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Check the README.md for setup instructions
          </p>
        </div>
      </div>
    </main>
  );
}
