//videogrid
import VideoCard from "./VideoCard";
import { Film } from "lucide-react";

export default function VideoGrid({ videos, refresh }: any) {
  if (!videos || videos.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <Film className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">No videos yet</h3>
        <p className="text-sm text-gray-500">Upload your first video to get started</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {videos.map((video: any) => (
        <VideoCard key={video._id} video={video} refresh={refresh} />
      ))}
    </div>
  );
}