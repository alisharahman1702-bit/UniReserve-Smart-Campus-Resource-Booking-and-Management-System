import { RotatingLines } from "react-loader-spinner";

// Centred loading spinner reused across every page that fetches data.
// RotatingLines is the same spinner used in the class-11 training repo.
const Loading = ({ label = "Loading..." }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <RotatingLines
        strokeColor="#3b82f6"
        strokeWidth="4"
        animationDuration="0.75"
        width="52"
        visible={true}
      />
      <p className="text-gray-500">{label}</p>
    </div>
  );
};

export default Loading;
