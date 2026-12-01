export default function Footer() {
  return (
    <footer className="border-t border-surface-200/50 py-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-surface-800/40 font-display font-bold">
            eco-k
          </p>
          <p className="text-xs text-surface-800/30">
            &copy; {new Date().getFullYear()} All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
