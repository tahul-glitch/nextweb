export default function Loading() {
  return (
    <div className="flex justify-center items-center h-64 bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="text-center space-y-2">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        <p className="text-gray-500 font-medium">Memuat data mahasiswa...</p>
      </div>
    </div>
  );
}