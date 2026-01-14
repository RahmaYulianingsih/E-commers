import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShoppingCart, Heart, RefreshCw, Truck, Headset, CheckCircle, Star, Mail, ArrowRight, ChevronLeft, ChevronRight,
    Loader2, Sparkles, Clock, TrendingUp, Eye, Shield, Award, Zap, Gift, Crown, Gem, Coins, Tag, ShoppingBag,
    CreditCard, Package, Users, ThumbsUp, BadgeCheck, Clock4, MapPin, Phone, MessageCircle, Minus, Plus, Watch
} from 'lucide-react';

import Navbar, { HEADER_HEIGHT_PADDING } from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { cartService } from '../services/CartService';

// =========================================================
// UTILITIES
// =========================================================

const API_BASE_URL = 'http://localhost:8080';
const PLACEHOLDER_URL = `https://placehold.co/100x100?text=NO+IMG`;

const formatPriceToIDR = (price) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(price);
};

// =========================================================
// KOMPONEN NOTIFIKASI CART
// =========================================================
const CartNotification = ({ message, isVisible, onClose }) => {
    useEffect(() => {
        if (isVisible) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isVisible, onClose]);

    if (!isVisible) return null;

    const isError = message.includes("Please log in") || message.includes("Failed to");
    const bgColorClass = isError ? "bg-red-600 shadow-red-400/50 border-red-300" : "bg-green-600 shadow-green-400/50 border-green-300";
    const IconComponent = isError ? Shield : CheckCircle;

    return (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ease-in-out">
            <div className={`flex items-center text-white text-sm font-bold px-6 py-3 rounded-full shadow-2xl space-x-3 border ${bgColorClass}`}>
                <IconComponent className="w-5 h-5 flex-shrink-0" />
                <span className="whitespace-nowrap">{message}</span>
                <button onClick={onClose} className="ml-2 text-white/80 hover:text-white font-extrabold transition-colors">
                    &times;
                </button>
            </div>
        </div>
    );
};

// =========================================================
// API SERVICE
// =========================================================
const apiService = {
    getProducts: async () => {
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            const response = await fetch(`${API_BASE_URL}/product/list`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Error fetching products:', error);
            return { success: false, products: [], error: 'Network or server error' };
        }
    },
    getCategories: async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/product/categories`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Error fetching categories:', error);
            return { success: false, categories: [], error: 'Network or server error' };
        }
    }
};

const watchColorPalette = [
    { primary: 'text-rose-600', bgLight: 'bg-rose-100', bgHover: 'bg-rose-200' },
    { primary: 'text-amber-600', bgLight: 'bg-amber-100', bgHover: 'bg-amber-200' },
    { primary: 'text-slate-800', bgLight: 'bg-slate-100', bgHover: 'bg-slate-200' },
    { primary: 'text-emerald-600', bgLight: 'bg-emerald-100', bgHover: 'bg-emerald-200' },
    { primary: 'text-blue-600', bgLight: 'bg-blue-100', bgHover: 'bg-blue-200' },
    { primary: 'text-purple-600', bgLight: 'bg-purple-100', bgHover: 'bg-purple-200' },
];

const watchFeatures = [
    { icon: Shield, title: 'Authentic Warranty', iconColor: 'text-emerald-600', colorIndex: 3 },
    { icon: Award, title: 'Swiss Certified', iconColor: 'text-amber-600', colorIndex: 1 },
    { icon: Gem, title: 'Premium Materials', iconColor: 'text-blue-600', colorIndex: 4 },
    { icon: Crown, title: 'Luxury Brand', iconColor: 'text-purple-600', colorIndex: 5 },
    { icon: Truck, title: 'Free Shipping', iconColor: 'text-slate-800', colorIndex: 2 },
    { icon: Clock4, title: '48-Hour Delivery', iconColor: 'text-rose-600', colorIndex: 0 },
    { icon: RefreshCw, title: '7-Day Returns', iconColor: 'text-slate-800', colorIndex: 2 },
    { icon: CreditCard, title: 'Flexible Payment', iconColor: 'text-emerald-600', colorIndex: 3 },
];

const CountdownTimer = ({ targetDate }) => {
    const calculateTimeLeft = () => {
        const difference = +new Date(targetDate) - +new Date();
        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setTimeout(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearTimeout(timer);
    });

    const pad = (num) => num < 10 ? `0${num}` : num;

    const timerComponents = [];
    Object.keys(timeLeft).forEach((interval) => {
        if (!timeLeft[interval] && interval !== 'seconds') {
            return;
        }
        timerComponents.push(
            <div key={interval} className="text-center w-16">
                <div className="text-4xl font-black mb-1 text-white">{pad(timeLeft[interval] || 0)}</div>
                <div className="text-slate-200 text-sm uppercase">{interval}</div>
            </div>
        );
    });

    return (
        <div className="flex space-x-4">
            {timerComponents.length === 3 ? timerComponents : <span className="text-xl font-bold text-white">Sale Ended!</span>}
        </div>
    );
};

const WatchPromoCard = ({ title, subtitle, discount, brand, color, icon: Icon }) => (
    <div className={`bg-gradient-to-br ${color} p-8 rounded-3xl text-white shadow-2xl hover:shadow-slate-800/30 transition-all duration-500 hover:scale-105 group overflow-hidden relative h-48 flex flex-col justify-between border border-white/10`}>
        <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-30 transition-opacity">
            <Icon className="w-16 h-16" />
        </div>
        <div>
            <div className="flex items-center mb-2">
                <Watch className="w-4 h-4 mr-2" />
                <span className="text-xs font-semibold tracking-wider">{brand}</span>
            </div>
            <h3 className="text-2xl font-black mb-1">{title}</h3>
            <p className="text-white/80 text-sm">{subtitle}</p>
        </div>
        <div className="flex justify-between items-end">
            <span className="text-4xl font-black">{discount}</span>
            <button className="bg-white text-slate-900 font-bold py-2 px-4 rounded-2xl text-sm hover:bg-slate-100 transition-colors">
                Shop Now
            </button>
        </div>
    </div>
);

const WatchStatsCard = ({ number, label, icon: Icon, colorIndex }) => {
    const { primary, bgLight, bgHover } = watchColorPalette[colorIndex % watchColorPalette.length];
    return (
        <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-slate-200/50 transition-all duration-500 hover:scale-105 border border-slate-100 text-center group">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:${bgHover} transition-colors ${bgLight}`}>
                <Icon className={`w-8 h-8 ${primary}`} />
            </div>
            <div className={`text-3xl font-black ${primary} mb-2`}>{number}</div>
            <div className="text-slate-600 font-medium">{label}</div>
        </div>
    );
};

const WatchFeatureCard = ({ title, description, icon: Icon, colorIndex }) => {
    const { primary, bgLight, bgHover } = watchColorPalette[colorIndex % watchColorPalette.length];
    return (
        <div className="bg-white rounded-3xl p-6 shadow-xl hover:shadow-slate-200/50 transition-all duration-500 border border-slate-100 group">
            <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-2xl group-hover:${bgHover} transition-colors ${bgLight}`}>
                    <Icon className={`w-6 h-6 ${primary}`} />
                </div>
                <div>
                    <h4 className="font-black text-slate-900 mb-2">{title}</h4>
                    <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
                </div>
            </div>
        </div>
    );
};

const MinimalWatchFeature = ({ title, icon: Icon, iconColor, colorIndex }) => {
    const { bgLight } = watchColorPalette[colorIndex % watchColorPalette.length];

    return (
        <div className="bg-white p-4 rounded-2xl shadow-md border border-slate-100 transition-all duration-300 hover:shadow-slate-200/50 hover:bg-slate-50 group text-center cursor-pointer">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:shadow-lg transition-shadow ${bgLight}`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{title}</h4>
        </div>
    );
};

const WatchMiniPromo = ({ title, subtitle, cta, bgClass }) => (
    <div className={`bg-gradient-to-br ${bgClass} rounded-3xl p-6 shadow-xl hover:shadow-slate-800/30 transition-all duration-500 group cursor-pointer text-white`}>
        <div className="flex justify-between items-center">
            <div>
                <div className="flex items-center mb-2">
                    <Watch className="w-4 h-4 mr-2" />
                    <h4 className="font-black text-white text-lg">{title}</h4>
                </div>
                <p className="text-white/80 text-sm">{subtitle}</p>
            </div>
            <button className="bg-white text-slate-900 font-bold py-2 px-4 rounded-2xl text-sm hover:bg-slate-100 transition-colors group-hover:scale-105">
                {cta}
            </button>
        </div>
    </div>
);

const WatchProductCard = ({ product, showNewBadge = false, onProductClick, onAddToCart }) => {
    const idrPrice = formatPriceToIDR(product.price);
    const oldIdrPrice = formatPriceToIDR(product.price * (1.2 + Math.random() * 0.2));
    const isNewProduct = showNewBadge && product.created_at &&
        (new Date() - new Date(product.created_at)) < (7 * 24 * 60 * 60 * 1000);
    const hasDiscount = product.price % 3 !== 0;

    const productImageUrl = (product.image && product.image.startsWith('/'))
        ? `${API_BASE_URL}${product.image}`
        : 'https://via.placeholder.com/256?text=No+Image';

    return (
        <div 
            className="bg-white p-4 rounded-3xl transition-all duration-500 shadow-xl hover:shadow-slate-200/50 hover:scale-105 border border-slate-100 relative overflow-hidden group cursor-pointer"
            onClick={() => onProductClick(product.id)}
        >
            {isNewProduct && (
                <div className="absolute top-4 left-4 z-20">
                    <span className="bg-rose-500 text-white text-xs font-bold px-3 py-2 rounded-2xl flex items-center shadow-lg">
                        <Sparkles className="w-3 h-3 mr-1" /> NEW
                    </span>
                </div>
            )}
            {hasDiscount && (
                <div className="absolute top-4 right-4 z-20">
                    <span className="bg-amber-500 text-white text-xs font-bold px-3 py-2 rounded-2xl shadow-lg">
                        -{Math.round(Math.random() * 30 + 10)}%
                    </span>
                </div>
            )}

            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl mb-4 flex items-center justify-center h-64 relative overflow-hidden border border-slate-100">
                {product.image ? (
                    <img
                        src={productImageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover transition-all duration-500 group-hover:scale-110"
                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/256?text=No+Image'; }}
                    />
                ) : (
                    <div className="h-full w-full flex items-center justify-center bg-slate-200 rounded-2xl">
                        <Watch className="w-12 h-12 text-slate-400" />
                    </div>
                )}

                <div className="absolute inset-0 bg-white/10 backdrop-blur-sm flex items-center justify-center space-x-4 opacity-0 group-hover:opacity-100 transition-all duration-500">
                    <button 
                        className="p-3 bg-white rounded-2xl text-slate-700 hover:text-rose-600 shadow-lg transition-all hover:scale-110"
                        onClick={(e) => { e.stopPropagation(); onProductClick(product.id); }}
                    >
                        <Eye className="w-5 h-5" />
                    </button>
                    <button 
                        className="p-3 bg-slate-800 rounded-2xl text-white hover:bg-slate-900 shadow-lg transition-all hover:scale-110"
                        onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                    >
                        <ShoppingCart className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                        {product.category_name || 'WATCHES'}
                    </p>
                    {product.stock > 0 ? (
                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                            In Stock
                        </span>
                    ) : (
                        <span className="text-xs font-medium text-rose-600 bg-rose-50 px-2 py-1 rounded-full">
                            Out of Stock
                        </span>
                    )}
                </div>
                <h3 className="text-lg font-black text-slate-900 line-clamp-2 leading-tight group-hover:text-slate-800 transition-colors">
                    {product.name}
                </h3>
                <div className="flex items-center space-x-2">
                    <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                    </div>
                    <span className="text-sm text-slate-500">({Math.floor(Math.random() * 100) + 20})</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                    <div className="flex flex-col space-y-1">
                        <span className="text-xl font-black text-slate-800">
                            {idrPrice}
                        </span>
                        {hasDiscount && (
                            <span className="text-xs text-slate-400 line-through font-medium">{oldIdrPrice}</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const CategorySlider = ({ categories }) => {
    const scrollContainerRef = useRef(null);
    const [showLeftArrow, setShowLeftArrow] = useState(false);
    const [showRightArrow, setShowRightArrow] = useState(true);

    const scroll = (direction) => {
        if (scrollContainerRef.current) {
            const scrollAmount = scrollContainerRef.current.clientWidth / 2;
            const newScrollLeft = scrollContainerRef.current.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);

            scrollContainerRef.current.scrollTo({
                left: newScrollLeft,
                behavior: 'smooth'
            });

            setTimeout(updateArrowVisibility, 300);
        }
    };

    const updateArrowVisibility = useCallback(() => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setShowLeftArrow(scrollLeft > 0);
            setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
        }
    }, []);

    useEffect(() => {
        updateArrowVisibility();
        const currentRef = scrollContainerRef.current;
        if(currentRef) {
            currentRef.addEventListener('scroll', updateArrowVisibility);
        }
        window.addEventListener('resize', updateArrowVisibility);
        
        return () => {
            window.removeEventListener('resize', updateArrowVisibility);
            if(currentRef) {
                currentRef.removeEventListener('scroll', updateArrowVisibility);
            }
        };
    }, [categories, updateArrowVisibility]);

    return (
        <section className="my-20 relative">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-3">
                    <Tag className="w-8 h-8 text-slate-800" />
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 mb-2">Browse by Brand</h2>
                        <p className="text-md text-slate-600">Discover premium watch collections</p>
                    </div>
                </div>

                <div className="flex space-x-2">
                    <button
                        onClick={() => scroll('left')}
                        className={`p-3 rounded-xl transition-all duration-300 ${
                            showLeftArrow
                                ? 'bg-slate-800 text-white hover:bg-slate-900 shadow-lg hover:shadow-xl'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                        disabled={!showLeftArrow}
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => scroll('right')}
                        className={`p-3 rounded-xl transition-all duration-300 ${
                            showRightArrow
                                ? 'bg-slate-800 text-white hover:bg-slate-900 shadow-lg hover:shadow-xl'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                        disabled={!showRightArrow}
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div
                ref={scrollContainerRef}
                className="flex space-x-4 overflow-x-scroll scroll-smooth py-4 px-2 -mx-2 snap-x snap-mandatory"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {categories.map((category, index) => {
                    const colorIndex = index % watchColorPalette.length;
                    const primaryColor = watchColorPalette[colorIndex].primary;
                    const bgFrom = index % 3 === 0 ? 'from-rose-100' : index % 3 === 1 ? 'from-amber-100' : 'from-slate-100';
                    const bgTo = index % 3 === 0 ? 'to-pink-100' : index % 3 === 1 ? 'to-orange-100' : 'to-gray-100';

                    return (
                        <div
                            key={category.id}
                            className="flex-shrink-0 w-full xs:w-[calc((100%-1rem*1)/2)] sm:w-[calc((100%-1rem*2)/3)] md:w-[calc((100%-1rem*3)/4)] lg:w-[calc((100%-1rem*5)/6)] group cursor-pointer snap-start"
                        >
                            <div className="bg-white rounded-2xl p-4 shadow-md hover:shadow-lg border border-slate-100 transition-all duration-500 hover:scale-105 hover:border-slate-300 h-64 flex flex-col justify-center items-center">
                                <div className="relative mb-4">
                                    <div className={`w-24 h-24 mx-auto rounded-full bg-gradient-to-br ${bgFrom} ${bgTo} flex items-center justify-center p-2 group-hover:from-slate-200 group-hover:to-gray-200 transition-all duration-500 overflow-hidden`}>
                                        {category.image ? (
                                            <img
                                                src={`${API_BASE_URL}${category.image}`}
                                                alt={category.name}
                                                className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-500"
                                                onError={(e) => { e.target.style.display = 'none'; }}
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center">
                                                <span className={`${primaryColor.replace('600', '700')} font-bold text-lg`}>{category.name.charAt(0)}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow-md">
                                        {Math.floor(Math.random() * 50) + 10} Timepieces
                                    </div>
                                </div>

                                <div className="text-center pt-2">
                                    <h3 className="text-lg font-black text-slate-900 mb-2 group-hover:text-slate-800 transition-colors line-clamp-1">
                                        {category.name}
                                    </h3>
                                    <button className="text-xs font-semibold text-slate-800 hover:text-slate-900 flex items-center justify-center space-x-1 group-hover:scale-105 transition-transform duration-300 mx-auto bg-slate-100 px-3 py-1.5 rounded-lg hover:bg-slate-200">
                                        <span>Browse</span>
                                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-300" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

const WatchUserFeedbackCard = ({ colorIndex }) => {
    const primaryColor = watchColorPalette[colorIndex % watchColorPalette.length].primary;
    const bgLight = watchColorPalette[colorIndex % watchColorPalette.length].bgLight;

    return (
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl hover:shadow-slate-200/50 transition-all duration-500">
            <div className="flex items-center mb-4">
                <div className={`${bgLight} w-10 h-10 rounded-full flex items-center justify-center mr-3`}>
                    <Watch className={`w-5 h-5 ${primaryColor}`} />
                </div>
                <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400" />)}
                </div>
            </div>
            <p className="text-slate-700 text-base italic mb-6">
                "The craftsmanship is exceptional. This watch exceeded all my expectations. A true masterpiece of horology."
            </p>
            <div className="flex items-center">
                <div className={`${bgLight} w-12 h-12 rounded-full flex items-center justify-center mr-4`}>
                    <span className={`${primaryColor.replace('600', '700')} font-bold`}>AL</span>
                </div>
                <div>
                    <p className="text-base font-black text-slate-900">Alexander Laurent</p>
                    <p className={`text-sm ${primaryColor}`}>Watch Collector</p>
                </div>
            </div>
        </div>
    );
};

// =========================================================
// MAIN COMPONENT - LUXURY WATCH E-COMMERCE
// =========================================================
export default function Home() {
    const { isAuthenticated } = useAuth();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notification, setNotification] = useState({ isVisible: false, message: '' });

    const navigate = useNavigate();
    const notificationTimeoutRef = useRef(null);
    const targetSaleDate = useRef(new Date(Date.now() + 24 * 60 * 60 * 1000)).current;

    const closeNotification = useCallback(() => {
        setNotification({ isVisible: false, message: '' });
    }, []);

    const handleProductClick = useCallback((productId) => {
        navigate(`/product/${productId}`);
    }, [navigate]);

    const handleShopNowClick = useCallback((e) => {
        if (e && typeof e.stopPropagation === 'function') {
            e.stopPropagation();
        }
        navigate(`/shop`);
    }, [navigate]);

    const handleAddToCart = useCallback(async (product) => {
        if (!isAuthenticated) {
            setNotification({
                isVisible: true,
                message: "Please log in first to add timepieces to your collection."
            });
            setTimeout(() => navigate('/login'), 1000);
            return;
        }

        if (!product || !product.id) return;
        
        try {
            const token = localStorage.getItem('authToken');
            const quantity = 1;

            const response = await cartService.addToCart(product.id, quantity, token);
            
            setNotification({
                isVisible: true,
                message: response.message || `Added "${product.name}" to your collection`
            });
            
            window.dispatchEvent(new Event('cartUpdated'));
        } catch (err) {
            console.error('Error adding to cart:', err);
            setNotification({
                isVisible: true,
                message: err.message || 'Failed to add timepiece to collection'
            });
        }
        
        if (notificationTimeoutRef.current) {
            clearTimeout(notificationTimeoutRef.current);
        }
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError('');

                const [productsResponse, categoriesResponse] = await Promise.all([
                    apiService.getProducts(),
                    apiService.getCategories()
                ]);

                if (productsResponse.success) {
                    const productsWithUnit = productsResponse.products.map(p => ({
                        ...p,
                        unit: p.unit || 'Piece'
                    }));
                    setProducts(productsWithUnit);
                } else if (productsResponse.error) {
                    setError(`Products: ${productsResponse.error}`);
                }

                if (categoriesResponse.success) {
                    setCategories(categoriesResponse.categories);
                } else if (categoriesResponse.error) {
                    setError(prev => prev ? `${prev} | Categories: ${categoriesResponse.error}` : `Categories: ${categoriesResponse.error}`);
                }
            } catch (error) {
                console.error('Error loading data:', error);
                setError('Error connecting to server. Please ensure the backend is running on port 8080.');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 font-sans">
                <Navbar />
                <div className={HEADER_HEIGHT_PADDING} />
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="flex flex-col justify-center items-center h-64 bg-white rounded-3xl shadow-xl border border-slate-100">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-slate-300 border-t-slate-800 rounded-full animate-spin"></div>
                            <Watch className="w-8 h-8 text-slate-800 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                        </div>
                        <p className="text-xl font-black text-slate-800 mt-4">Loading Premium Timepieces...</p>
                        <p className="text-slate-600 text-sm mt-2">Precision takes time</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const MAIN_CONTAINER_CLASS = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";

    const luxuryWatches = products.filter(p => 
        p.category_name?.toLowerCase().includes('watch') || 
        p.name?.toLowerCase().includes('watch') ||
        p.category_name?.toLowerCase().includes('timepiece')
    ).slice(0, 8);

    const newArrivals = [...products]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 8);

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <Navbar />

            <CartNotification 
                message={notification.message}
                isVisible={notification.isVisible}
                onClose={closeNotification}
            />

            <div className={HEADER_HEIGHT_PADDING} aria-hidden="true" />

            <main className={MAIN_CONTAINER_CLASS}>

                {error && (
                    <div className="my-6 p-4 bg-rose-100 border border-rose-400 text-rose-700 rounded-xl">
                        <div className="flex justify-between items-center">
                            <span className="font-medium">{error}</span>
                            <button
                                onClick={() => setError('')}
                                className="text-rose-700 hover:text-rose-900 font-bold"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                {/* 1. LUXURY WATCH HERO SECTION */}
                <section className="my-16 pt-8">
                    <div className="bg-gradient-to-br from-slate-900 to-gray-900 rounded-3xl p-12 shadow-2xl border border-slate-800 relative overflow-hidden">
                        <div className="absolute inset-0">
                            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-500/10 to-rose-500/10 rounded-full blur-3xl"></div>
                            <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-500/10 to-emerald-500/10 rounded-full blur-3xl"></div>
                        </div>
                        
                        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                            <div>
                                <div className="flex items-center mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 flex items-center justify-center mr-3">
                                        <Crown className="w-6 h-6 text-white" />
                                    </div>
                                    <span className="text-amber-300 font-semibold text-sm uppercase tracking-widest">LUXURY TIMEPIECES</span>
                                </div>
                                
                                <h1 className="text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">
                                    Masterpiece <span className="bg-gradient-to-r from-amber-400 to-rose-400 bg-clip-text text-transparent">Horology</span> Collection
                                </h1>
                                
                                <p className="text-slate-300 text-lg mb-8 max-w-2xl">
                                    Discover the finest collection of luxury watches. Each timepiece is a testament to precision engineering, 
                                    exquisite craftsmanship, and timeless elegance.
                                </p>
                                
                                <div className="flex flex-wrap gap-4">
                                    <button 
                                        onClick={handleShopNowClick}
                                        className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 shadow-2xl hover:shadow-amber-500/30 hover:scale-105"
                                    >
                                        <div className="flex items-center">
                                            <Watch className="w-5 h-5 mr-2" />
                                            Explore Collection
                                            <ArrowRight className="w-5 h-5 ml-2" />
                                        </div>
                                    </button>
                                    <button className="bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 hover:bg-white/20 hover:scale-105">
                                        Learn About Watches
                                    </button>
                                </div>
                            </div>
                            
                            <div className="relative">
                                <div className="relative z-10">
                                    <div className="bg-gradient-to-br from-slate-800 to-gray-900 rounded-2xl p-8 border border-slate-700 shadow-xl">
                                        <div className="flex items-center justify-center mb-6">
                                            <div className="relative">
                                                <div className="w-32 h-32 rounded-full border-2 border-amber-500/30 flex items-center justify-center animate-pulse">
                                                    <div className="w-24 h-24 rounded-full border border-amber-500/50 flex items-center justify-center">
                                                        <Watch className="w-16 h-16 text-amber-400" />
                                                    </div>
                                                </div>
                                                <div className="absolute -top-2 -right-2">
                                                    <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                                                        <BadgeCheck className="w-6 h-6 text-white" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <h3 className="text-2xl font-bold text-white mb-3">Premium Service</h3>
                                            <p className="text-slate-400 mb-6">
                                                Every timepiece comes with our premium guarantee
                                            </p>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-amber-400">2Y</div>
                                                    <div className="text-xs text-slate-400">Warranty</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-emerald-400">100%</div>
                                                    <div className="text-xs text-slate-400">Authentic</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-blue-400">24h</div>
                                                    <div className="text-xs text-slate-400">Delivery</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. PREMIUM WATCH FEATURES */}
                <section className="my-16">
                    <div className="text-center mb-10">
                        <div className="flex items-center justify-center mb-4">
                            <Gem className="w-8 h-8 text-amber-600 mr-2" />
                            <h2 className="text-3xl font-black text-slate-900">Luxury Watch Experience</h2>
                        </div>
                        <p className="text-slate-600 max-w-2xl mx-auto">
                            Experience the pinnacle of horology with our premium services and guarantees
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {watchFeatures.slice(0, 4).map((feature, index) => (
                            <WatchFeatureCard
                                key={index}
                                title={feature.title}
                                description="Premium service included with every purchase"
                                icon={feature.icon}
                                colorIndex={feature.colorIndex}
                            />
                        ))}
                    </div>
                </section>

                {/* 3. WATCH PROMOTIONS */}
                <section className="my-16">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <WatchPromoCard
                            title="Swiss Collection"
                            subtitle="Limited edition timepieces"
                            discount="30% OFF"
                            brand="SWISS MADE"
                            color="from-slate-800 to-gray-900"
                            icon={Watch}
                        />
                        <WatchPromoCard
                            title="Luxury Sale"
                            subtitle="Premium brands included"
                            discount="25% OFF"
                            brand="PREMIUM"
                            color="from-amber-700 to-orange-700"
                            icon={Crown}
                        />
                        <WatchPromoCard
                            title="Smart Watches"
                            subtitle="Latest technology"
                            discount="20% OFF"
                            brand="TECH"
                            color="from-blue-700 to-cyan-700"
                            icon={Zap}
                        />
                    </div>
                </section>

                {/* 4. WATCH COLLECTIONS */}
                {categories.length > 0 && <CategorySlider categories={categories} />}

                {/* 5. FEATURED WATCHES */}
                {luxuryWatches.length > 0 && (
                    <section className="my-20">
                        <div className="flex justify-between items-center mb-12">
                            <div>
                                <div className="flex items-center space-x-3 mb-3">
                                    <Crown className="w-8 h-8 text-amber-600" />
                                    <h2 className="text-4xl font-black text-slate-900">Featured Timepieces</h2>
                                </div>
                                <p className="text-lg text-slate-600">Our most exquisite watch collection</p>
                            </div>
                            <a href="/shop" className="text-base font-semibold text-slate-800 hover:text-slate-900 flex items-center transition-colors bg-slate-100 px-6 py-3 rounded-2xl hover:bg-slate-200">
                                View All <ArrowRight className="w-5 h-5 ml-2" />
                            </a>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {luxuryWatches.map((product, index) => (
                                <WatchProductCard 
                                    key={product.id || index} 
                                    product={product} 
                                    showNewBadge={true} 
                                    onProductClick={handleProductClick} 
                                    onAddToCart={handleAddToCart}
                                />
                            ))}
                        </div>
                    </section>
                )}

                {/* 6. NEW ARRIVALS */}
                <section className="my-20">
                    <div className="flex justify-between items-center mb-12">
                        <div>
                            <div className="flex items-center space-x-3 mb-3">
                                <Clock className="w-8 h-8 text-slate-800" />
                                <h2 className="text-4xl font-black text-slate-900">New Arrivals</h2>
                            </div>
                            <p className="text-lg text-slate-600">Latest additions to our collection</p>
                        </div>
                        <a href="/shop" className="text-base font-semibold text-slate-800 hover:text-slate-900 flex items-center transition-colors bg-slate-100 px-6 py-3 rounded-2xl hover:bg-slate-200">
                            View All <ArrowRight className="w-5 h-5 ml-2" />
                        </a>
                    </div>

                    {newArrivals.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {newArrivals.map((product, index) => (
                                <WatchProductCard 
                                    key={product.id || index} 
                                    product={product} 
                                    showNewBadge={true} 
                                    onProductClick={handleProductClick} 
                                    onAddToCart={handleAddToCart}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-white rounded-3xl shadow-xl border border-slate-100">
                            <Watch className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-slate-900 mb-2">No New Arrivals Yet</h3>
                            <p className="text-slate-600">Check back soon for new timepieces!</p>
                        </div>
                    )}
                </section>

                {/* 7. LUXURY SALE BANNER */}
                <section className="my-20">
                    <div className="bg-gradient-to-r from-slate-900 to-gray-900 p-12 rounded-3xl shadow-2xl text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
                        <div className="relative z-10">
                            <div className="flex justify-between items-center">
                                <div className="max-w-lg">
                                    <div className="flex items-center mb-4">
                                        <Gem className="w-6 h-6 text-amber-400 mr-2" />
                                        <h2 className="text-4xl font-black mb-4">LUXURY WATCH SALE</h2>
                                    </div>
                                    <p className="text-slate-200 text-lg mb-6">
                                        Exclusive discounts on premium timepieces. Limited offer ends soon.
                                    </p>
                                    <button 
                                        onClick={handleShopNowClick}
                                        className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-bold py-3 px-8 rounded-2xl shadow-lg hover:shadow-amber-500/30 transition-all duration-300"
                                    >
                                        Shop Luxury Sale
                                    </button>
                                </div>
                                <div className="text-center hidden sm:block">
                                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                                        <CountdownTimer targetDate={targetSaleDate} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 8. MINI PROMOTIONS */}
                <section className="my-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <WatchMiniPromo
                            title="Free Insured Shipping"
                            subtitle="On all orders above Rp 10.000.000"
                            cta="Learn More"
                            bgClass="bg-gradient-to-r from-emerald-600 to-teal-600"
                        />
                        <WatchMiniPromo
                            title="VIP Membership"
                            subtitle="Exclusive benefits for collectors"
                            cta="Join Now"
                            bgClass="bg-gradient-to-r from-purple-600 to-pink-600"
                        />
                    </div>
                </section>

                {/* 9. TRUST BADGES */}
                <section className="my-16">
                    <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-black text-slate-900 mb-2">Why Collectors Trust Us</h3>
                            <p className="text-slate-600">Join our community of watch enthusiasts</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {[
                                { icon: BadgeCheck, text: "Authenticity Guarantee" },
                                { icon: Gem, text: "Premium Materials" },
                                { icon: Shield, text: "Secure Transactions" },
                                { icon: Clock4, text: "Express Delivery" }
                            ].map((item, index) => (
                                <div key={index} className="text-center">
                                    <div className="bg-slate-100 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                        <item.icon className="w-6 h-6 text-slate-800" />
                                    </div>
                                    <div className="text-sm font-medium text-slate-700">{item.text}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 10. COLLECTOR REVIEWS */}
                <section className="my-20">
                    <h2 className="text-3xl font-black text-slate-900 mb-10 flex justify-between items-center">
                        Collector Reviews 
                        <div className="flex space-x-3">
                            <button className="p-3 bg-slate-100 rounded-full hover:bg-slate-200 text-slate-700 transition-colors">
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button className="p-3 bg-slate-100 rounded-full hover:bg-slate-200 text-slate-700 transition-colors">
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <WatchUserFeedbackCard colorIndex={0} />
                        <WatchUserFeedbackCard colorIndex={1} />
                        <WatchUserFeedbackCard colorIndex={2} />
                    </div>
                </section>

                {/* 11. FINAL LUXURY CTA */}
                <section className="my-20">
                    <div className="bg-gradient-to-br from-slate-900 to-gray-900 rounded-3xl p-12 text-white text-center shadow-2xl border border-slate-800">
                        <div className="flex justify-center mb-6">
                            <div className="w-16 h-16 rounded-full border-2 border-amber-500/50 flex items-center justify-center">
                                <Crown className="w-8 h-8 text-amber-400" />
                            </div>
                        </div>
                        <h2 className="text-4xl font-black mb-4">Begin Your Watch Collection</h2>
                        <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
                            Discover timepieces that transcend trends and become family heirlooms.
                        </p>
                        <div className="flex justify-center space-x-4">
                            <button 
                                onClick={handleShopNowClick}
                                className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-bold py-3 px-8 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-amber-500/30"
                            >
                                Start Collecting
                            </button>
                            <button className="bg-transparent hover:bg-white/10 text-white font-bold py-3 px-8 rounded-2xl transition-colors border border-white/30">
                                Book Consultation
                            </button>
                        </div>
                    </div>
                </section>

            </main>

            <Footer />
        </div>
    );
}