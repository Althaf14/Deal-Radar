import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating, setRating, interactive = false, size = 20 }) => {
    const [hoverRating, setHoverRating] = useState(0);

    const displayRating = hoverRating || rating;

    return (
        <div style={{ display: 'flex', gap: '4px' }}>
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    id={`star-${star}`}
                    size={size}
                    style={{
                        cursor: interactive ? 'pointer' : 'default',
                        transition: 'all 0.2s ease',
                        transform: interactive && hoverRating === star ? 'scale(1.2)' : 'scale(1)',
                        fill: star <= displayRating ? '#fbbf24' : 'transparent',
                        color: star <= displayRating ? '#fbbf24' : '#475569'
                    }}
                    onMouseEnter={() => interactive && setHoverRating(star)}
                    onMouseLeave={() => interactive && setHoverRating(0)}
                    onClick={() => interactive && setRating(star)}
                />
            ))}
        </div>
    );
};

export default StarRating;
