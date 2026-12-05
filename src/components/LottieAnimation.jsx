import Lottie from "lottie-react";
import { useEffect, useState } from "react";

export default function LottieAnimation() {
  const [animationData, setAnimationData] = useState(null);

  useEffect(() => {
    fetch("/smartspend.json")
      .then((response) => response.json())
      .then((data) => {
        setAnimationData(data);
      })
      .catch((error) => console.error("Error loading animation:", error));
  }, []);

  if (!animationData) {
    return null;
  }

  return (
    <div className="w-full flex items-center justify-center">
      <Lottie
        animationData={animationData}
        loop={true}
        autoplay={true}
        initialSegment={[0, 500]}
        className="w-full"
      />
    </div>
  );
}
