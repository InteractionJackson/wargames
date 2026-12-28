/** Phone shows the list or the detail. Tablet shows both, side by side. */
export default function SplitView({ list, detail, showDetail }) {
  return (
    <div className="relative flex min-h-0 flex-1">
      <div className={`flex h-full w-full flex-col md:w-80 md:shrink-0 md:border-r md:border-line lg:w-96 ${showDetail ? 'max-md:invisible' : ''}`}>
        {list}
      </div>
      <div className={`absolute inset-0 md:static md:min-w-0 md:flex-1 ${showDetail ? '' : 'max-md:hidden'}`}>{detail}</div>
    </div>
  );
}
