import React, { useState } from "react";
import { Star } from "lucide-react"; // You can install lucide-react or use any star icon

const StarRating = ({
  totalStars = 5,
  initialRating = 0,
  onChange = () => {},
  size = 24,
  activeColor = "#facc15", // yellow-400
  inactiveColor = "#d1d5db", // gray-300
}) => {
  const [rating, setRating] = useState(initialRating);
  const [hover, setHover] = useState(0);

  const handleClick = (value) => {
    setRating(value);
    onChange(value);
  };

  return (
    <div className="flex space-x-1 cursor-pointer ">
      {[...Array(totalStars)].map((_, index) => {
        const value = index + 1;
        return (
          <Star
            key={value}
            size={size}
            fill={value <= (hover || rating) ? activeColor : inactiveColor}
            color={value <= (hover || rating) ? activeColor : inactiveColor}
            onClick={() => handleClick(value)}
            onMouseEnter={() => setHover(value)}
            onMouseLeave={() => setHover(0)}
            className="transition-transform duration-150 hover:scale-110"
          />
        );
      })}
    </div>
  );
};

export default StarRating;
