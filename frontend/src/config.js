export const API_BASE_URL = "http://localhost:5000";
export const BACKEND_URL = "http://localhost:5000";

export const CATEGORY_PLACEHOLDERS = {
    'Electronics': "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=600&auto=format&fit=crop",
    'Fashion': "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=600&auto=format&fit=crop",
    'Grocery': "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop",
    'Food': "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=600&auto=format&fit=crop",
    'Restaurant': "https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=600&auto=format&fit=crop",
    'Services': "https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=600&auto=format&fit=crop",
    'DEFAULT': "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=600&auto=format&fit=crop"
};

export const PLACEHOLDERS = {
    ...CATEGORY_PLACEHOLDERS,
    SHOP: CATEGORY_PLACEHOLDERS.DEFAULT,
    DEAL: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=600&auto=format&fit=crop",
    PROFILE: "/uploads/profiles/default.png"
};

export const getImageUrl = (path, fallbackType = 'SHOP', category = null) => {
    if (!path) {
        if (category && CATEGORY_PLACEHOLDERS[category]) {
            return CATEGORY_PLACEHOLDERS[category];
        }
        return PLACEHOLDERS[fallbackType] || PLACEHOLDERS.DEFAULT;
    }
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }
    return `${BACKEND_URL}${path}`;
};
