const EmptyData = ({
  title = "Belum ada data",
  description = "Data belum tersedia.",
}) => (
  <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-xl text-blue-600">
      <span>i</span>
    </div>
    <h3 className="font-semibold text-gray-800">{title}</h3>
    <p className="mt-1 text-sm text-gray-500">{description}</p>
  </div>
);

export default EmptyData;
