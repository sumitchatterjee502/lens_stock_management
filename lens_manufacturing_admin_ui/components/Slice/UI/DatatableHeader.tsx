'use client';
const DatatableHeader = ({ title, description }: { title: string; description: string }) => {
  return (
    <div className="mb-6 flex items-baseline gap-3 flex-wrap border-b border-gray-200/80 pb-3">
      <div className="flex items-baseline gap-2 min-w-0">
        <span
          className="h-5 w-0.5 flex-shrink-0 rounded-full bg-[#667eea]"
          aria-hidden
        />
        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">{title}</h1>
      </div>
      {/* <p className="text-sm text-[#667eea] hover:text-[#764ba2] hover:underline underline-offset-2 cursor-default transition-colors">
        {description}
      </p> */}
    </div>
  );
};

export default DatatableHeader;