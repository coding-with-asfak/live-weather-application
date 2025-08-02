import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Cloud,
    Sun,
    CloudRain,
    CloudSnow,
    Wind,
    Eye,
    Droplets,
    Thermometer,
    Gauge,
    Navigation,
    Zap,
    CloudDrizzle,
    MapPin,
    RefreshCw,
} from "lucide-react"

const App = () => {
    const [weather, setWeather] = useState(null)
    const [location, setLocation] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const API_KEY = "2d8ba87b66db44c9975154640250208"

    const fetchWeather = async (city = null, lat = null, lon = null) => {
        setLoading(true)
        setError("")
        try {
            let url = ""
            if (lat && lon) {
                url = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${lat},${lon}`
            } else if (city) {
                url = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}`
            } else {
                throw new Error("No city or coordinates provided")
            }

            const response = await fetch(url)
            if (!response.ok) throw new Error("Failed to fetch weather")
            const data = await response.json()

            const formattedData = {
                name: data.location.name,
                sys: { country: data.location.country },
                weather: [
                    {
                        main: data.current.condition.text,
                        description: data.current.condition.text,
                        code: data.current.condition.code,
                    },
                ],
                main: {
                    temp: data.current.temp_c,
                    feels_like: data.current.feelslike_c,
                    humidity: data.current.humidity,
                    pressure: data.current.pressure_mb,
                },
                wind: {
                    speed: data.current.wind_kph / 3.6,
                    deg: data.current.wind_degree,
                },
                visibility: data.current.vis_km * 1000,
                uv: data.current.uv || 0,
                isDay: data.current.is_day,
            }

            setWeather(formattedData)
        } catch (err) {
            console.error(err)
            setError("Could not load weather data")
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = (e) => {
        e.preventDefault()
        if (location.trim()) {
            fetchWeather(location)
        }
    }

    const handleRefresh = () => {
        if (weather) {
            fetchWeather(weather.name)
        }
    }

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords
                    fetchWeather(null, latitude, longitude)
                },
                (err) => {
                    console.error("Geolocation error:", err)
                    fetchWeather("New York")
                },
            )
        } else {
            fetchWeather("New York")
        }
    }, [])

    const getWeatherType = (description, temp, isDay, code) => {
        const desc = description?.toLowerCase() || ""

        if (code) {
            if (code === 1087 || (code >= 1273 && code <= 1282)) return "thunderstorm"
            if (
                [1066, 1069, 1072, 1114, 1117, 1147, 1150, 1153, 1168, 1171, 1198, 1201, 1204, 1207, 1237].includes(code) ||
                (code >= 1210 && code <= 1225) ||
                (code >= 1249 && code <= 1264) ||
                (code >= 1279 && code <= 1282)
            ) {
                return "snow"
            }
            if (
                [1063, 1150, 1153, 1168, 1171].includes(code) ||
                (code >= 1180 && code <= 1201) ||
                (code >= 1240 && code <= 1246)
            ) {
                if ([1150, 1153, 1168, 1171, 1180, 1183, 1240].includes(code)) {
                    return "drizzle"
                }
                return "rain"
            }
            if ([1030, 1135, 1147].includes(code)) return "fog"
            if ([1003, 1006, 1009].includes(code)) {
                if (code === 1003) return isDay ? (temp >= 25 ? "warm" : temp >= 15 ? "cool" : "cold") : "cool_night"
                if (code === 1006) return "cloudy"
                if (code === 1009) return temp <= 5 ? "cold" : "cloudy"
            }
            if (code === 1000) {
                if (isDay) {
                    if (temp >= 35) return "hot"
                    if (temp >= 25) return "warm"
                    if (temp >= 15) return "cool"
                    return "cold"
                } else {
                    if (temp >= 20) return "warm_night"
                    if (temp >= 10) return "cool_night"
                    return "cold_night"
                }
            }
        }

        // Fallback logic remains the same
        if (desc.includes("thunder") || desc.includes("storm")) return "thunderstorm"
        if (desc.includes("snow") || desc.includes("blizzard") || desc.includes("sleet") || desc.includes("flurries"))
            return "snow"
        if (desc.includes("drizzle") || desc.includes("light rain") || desc.includes("mist")) return "drizzle"
        if (desc.includes("rain") || desc.includes("shower") || desc.includes("downpour")) return "rain"
        if (desc.includes("fog") || desc.includes("haze") || desc.includes("mist")) return "fog"

        if (desc.includes("overcast") || desc.includes("cloudy")) {
            if (temp <= 5) return "cold"
            return "cloudy"
        }
        if (desc.includes("partly cloudy") || desc.includes("partly sunny")) {
            if (isDay) {
                if (temp >= 30) return "warm"
                if (temp >= 20) return "cool"
                return "cold"
            } else {
                if (temp >= 15) return "cool_night"
                return "cold_night"
            }
        }

        if (desc.includes("clear") || desc.includes("sunny")) {
            if (isDay) {
                if (temp >= 35) return "hot"
                if (temp >= 25) return "warm"
                if (temp >= 15) return "cool"
                return "cold"
            } else {
                if (temp >= 20) return "warm_night"
                if (temp >= 10) return "cool_night"
                return "cold_night"
            }
        }

        if (temp <= -5) return "freezing"
        if (temp <= 0) return "snow"
        if (temp <= 5) return "cold"
        if (temp >= 35) return isDay ? "hot" : "warm_night"
        if (temp >= 25) return isDay ? "warm" : "cool_night"
        if (temp >= 15) return isDay ? "cool" : "cool_night"
        if (temp >= 5) return isDay ? "cool" : "cold_night"
        return isDay ? "cool" : "cool_night"
    }

    const getWeatherIcon = (weatherType) => {
        const iconVariants = {
            initial: { scale: 0, rotate: -180 },
            animate: {
                scale: 1,
                rotate: 0,
                transition: {
                    type: "spring",
                    stiffness: 200,
                    damping: 10,
                },
            },
        }

        const pulseVariants = {
            animate: {
                scale: [1, 1.1, 1],
                transition: {
                    duration: 2,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                },
            },
        }

        const bounceVariants = {
            animate: {
                y: [0, -10, 0],
                transition: {
                    duration: 1.5,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                },
            },
        }

        switch (weatherType) {
            case "hot":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <motion.div variants={pulseVariants} animate="animate">
                            <Sun className="w-20 h-20 text-red-400" />
                        </motion.div>
                    </motion.div>
                )
            case "warm":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Sun className="w-20 h-20 text-yellow-400" />
                    </motion.div>
                )
            case "cool":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Sun className="w-20 h-20 text-blue-300" />
                    </motion.div>
                )
            case "cold":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Cloud className="w-20 h-20 text-blue-200" />
                    </motion.div>
                )
            case "freezing":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <motion.div variants={bounceVariants} animate="animate">
                            <CloudSnow className="w-20 h-20 text-blue-100" />
                        </motion.div>
                    </motion.div>
                )
            case "cloudy":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Cloud className="w-20 h-20 text-gray-400" />
                    </motion.div>
                )
            case "rain":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <motion.div variants={bounceVariants} animate="animate">
                            <CloudRain className="w-20 h-20 text-blue-400" />
                        </motion.div>
                    </motion.div>
                )
            case "drizzle":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <CloudDrizzle className="w-20 h-20 text-blue-300" />
                    </motion.div>
                )
            case "snow":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <motion.div variants={bounceVariants} animate="animate">
                            <CloudSnow className="w-20 h-20 text-blue-200" />
                        </motion.div>
                    </motion.div>
                )
            case "thunderstorm":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <motion.div variants={pulseVariants} animate="animate">
                            <Zap className="w-20 h-20 text-yellow-300" />
                        </motion.div>
                    </motion.div>
                )
            case "fog":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Cloud className="w-20 h-20 text-gray-300 opacity-60" />
                    </motion.div>
                )
            case "warm_night":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Sun className="w-20 h-20 text-orange-300 opacity-70" />
                    </motion.div>
                )
            case "cool_night":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Cloud className="w-20 h-20 text-purple-300" />
                    </motion.div>
                )
            case "cold_night":
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Cloud className="w-20 h-20 text-blue-300" />
                    </motion.div>
                )
            default:
                return (
                    <motion.div variants={iconVariants} initial="initial" animate="animate">
                        <Sun className="w-20 h-20 text-yellow-400" />
                    </motion.div>
                )
        }
    }

    const getBackgroundClass = (weatherType) => {
        switch (weatherType) {
            case "hot":
                return "bg-gradient-to-br from-red-400 via-orange-500 to-yellow-600"
            case "warm":
                return "bg-gradient-to-br from-yellow-300 via-orange-400 to-red-400"
            case "cool":
                return "bg-gradient-to-br from-blue-300 via-sky-400 to-cyan-500"
            case "cold":
                return "bg-gradient-to-br from-slate-400 via-blue-500 to-indigo-600"
            case "freezing":
                return "bg-gradient-to-br from-blue-100 via-blue-200 to-cyan-300"
            case "cloudy":
                return "bg-gradient-to-br from-gray-400 via-gray-500 to-slate-600"
            case "rain":
                return "bg-gradient-to-br from-slate-600 via-gray-700 to-blue-900"
            case "drizzle":
                return "bg-gradient-to-br from-gray-500 via-slate-600 to-blue-700"
            case "snow":
                return "bg-gradient-to-br from-slate-700 via-blue-500 to-cyan-200"
            case "thunderstorm":
                return "bg-gradient-to-br from-gray-800 via-slate-900 to-black"
            case "fog":
                return "bg-gradient-to-br from-gray-300 via-slate-400 to-gray-500"
            case "warm_night":
                return "bg-gradient-to-br from-purple-800 via-indigo-900 to-black"
            case "cool_night":
                return "bg-gradient-to-br from-indigo-800 via-purple-900 to-black"
            case "cold_night":
                return "bg-gradient-to-br from-blue-900 via-indigo-900 to-black"
            default:
                return "bg-gradient-to-br from-blue-400 via-blue-500 to-yellow-400"
        }
    }

    const getVibeMessage = (weatherType, temp) => {
        switch (weatherType) {
            case "hot":
                return {
                    title: "🔥 SCORCHING HOT!",
                    message: "It's blazing outside! Stay hydrated and find some shade.",
                    vibe: "The heat is intense - you can almost feel the sun burning!",
                }
            case "warm":
                return {
                    title: "☀️ Perfect Weather!",
                    message: "Beautiful warm day - perfect for outdoor activities!",
                    vibe: "Feels like a warm embrace from mother nature!",
                }
            case "cool":
                return {
                    title: "🌤️ Refreshingly Cool",
                    message: "Nice and cool - grab a light jacket just in case.",
                    vibe: "Crisp and refreshing - perfect for a walk!",
                }
            case "cold":
                return {
                    title: "🥶 Bundle Up!",
                    message: "It's getting chilly out there - dress warmly!",
                    vibe: "You can feel the cold breeze cutting through!",
                }
            case "freezing":
                return {
                    title: "❄️ FREEZING COLD!",
                    message: "Extremely cold - multiple layers recommended!",
                    vibe: "Brrr! It's so cold you can see your breath!",
                }
            case "rain":
                return {
                    title: "🌧️ Rainy Day",
                    message: "Don't forget your umbrella - it's pouring!",
                    vibe: "You can hear the rain pattering against the windows!",
                }
            case "drizzle":
                return {
                    title: "🌦️ Light Rain",
                    message: "Light drizzle in the air - might need a light jacket!",
                    vibe: "Gentle droplets are dancing in the air!",
                }
            case "snow":
                return {
                    title: "🌨️ Winter Wonderland",
                    message: "Snow is falling - drive carefully and stay warm!",
                    vibe: "Magical snow is dancing in the air!",
                }
            case "thunderstorm":
                return {
                    title: "⚡ THUNDERSTORM!",
                    message: "Powerful storm in progress - stay indoors!",
                    vibe: "Nature's raw power is unleashed - lightning splits the sky!",
                }
            case "fog":
                return {
                    title: "🌫️ Mysterious Fog",
                    message: "Thick fog reduces visibility - drive carefully!",
                    vibe: "The world is wrapped in a mysterious misty blanket!",
                }
            case "cloudy":
                return {
                    title: "☁️ Overcast Skies",
                    message: "Cloudy day with comfortable conditions.",
                    vibe: "Soft clouds are painting the sky gray!",
                }
            case "warm_night":
                return {
                    title: "🌙 Warm Evening",
                    message: "Pleasant warm night - perfect for evening strolls!",
                    vibe: "The night air feels like a gentle caress!",
                }
            case "cool_night":
                return {
                    title: "🌌 Cool Night",
                    message: "Cool evening air - grab a light sweater!",
                    vibe: "The stars are twinkling in the crisp night air!",
                }
            case "cold_night":
                return {
                    title: "🌃 Chilly Night",
                    message: "Cold night ahead - bundle up warm!",
                    vibe: "The night has a sharp, cold bite to it!",
                }
            default:
                return {
                    title: "🌍 Current Conditions",
                    message: "Check out the current weather conditions",
                    vibe: "Experience the atmosphere around you!",
                }
        }
    }

    // Enhanced weather effects with Framer Motion
    const HotEffect = () => (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
            {[...Array(12)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-full h-32 opacity-20"
                    style={{
                        top: `${Math.random() * 100}%`,
                        background: "linear-gradient(90deg, transparent, rgba(255,100,0,0.4), transparent)",
                    }}
                    animate={{
                        x: ["-100%", "200%"],
                        opacity: [0, 0.4, 0],
                    }}
                    transition={{
                        duration: 3 + Math.random() * 2,
                        repeat: Number.POSITIVE_INFINITY,
                        delay: Math.random() * 2,
                        ease: "easeInOut",
                    }}
                />
            ))}
        </div>
    )

    const ThunderstormEffect = () => (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
            <motion.div
                className="absolute inset-0 bg-white"
                animate={{
                    opacity: [0, 0, 0.8, 0, 0, 0.6, 0],
                }}
                transition={{
                    duration: 4,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: Math.random() * 3,
                }}
            />
            {[...Array(250)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-0.5 bg-blue-200 opacity-90"
                    style={{
                        left: `${Math.random() * 100}%`,
                        height: `${Math.random() * 40 + 30}px`,
                    }}
                    animate={{
                        y: ["-100vh", "100vh"],
                        x: [0, Math.random() * 20 - 10],
                    }}
                    transition={{
                        duration: Math.random() * 0.2 + 0.1,
                        repeat: Number.POSITIVE_INFINITY,
                        delay: Math.random() * 2,
                        ease: "linear",
                    }}
                />
            ))}
        </div>
    )

    const SnowEffect = () => (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
            {[...Array(150)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-white rounded-full opacity-90"
                    style={{
                        left: `${Math.random() * 100}%`,
                    }}
                    animate={{
                        y: ["-100vh", "100vh"],
                        x: [0, Math.random() * 100 - 50],
                        rotate: [0, 360],
                    }}
                    transition={{
                        duration: Math.random() * 4 + 3,
                        repeat: Number.POSITIVE_INFINITY,
                        delay: Math.random() * 5,
                        ease: "linear",
                    }}
                />
            ))}
        </div>
    )

    const FogEffect = () => (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
            {[...Array(8)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-full h-full bg-gray-300 opacity-15 blur-3xl"
                    animate={{
                        x: ["-100px", "100px"],
                        y: ["-50px", "50px"],
                        scale: [0.8, 1.2, 0.8],
                    }}
                    transition={{
                        duration: 15 + Math.random() * 10,
                        repeat: Number.POSITIVE_INFINITY,
                        delay: Math.random() * 5,
                        ease: "easeInOut",
                    }}
                />
            ))}
        </div>
    )

    const RainEffect = () => (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
            {[...Array(200)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-0.5 bg-blue-300 opacity-80"
                    style={{
                        left: `${Math.random() * 100}%`,
                        height: `${Math.random() * 25 + 20}px`,
                    }}
                    animate={{
                        y: ["-100vh", "100vh"],
                        x: [0, Math.random() * 15 - 7.5],
                    }}
                    transition={{
                        duration: Math.random() * 0.4 + 0.3,
                        repeat: Number.POSITIVE_INFINITY,
                        delay: Math.random() * 2,
                        ease: "linear",
                    }}
                />
            ))}
        </div>
    )

    const renderWeatherEffect = (weatherType) => {
        switch (weatherType) {
            case "hot":
                return <HotEffect />
            case "thunderstorm":
                return <ThunderstormEffect />
            case "rain":
            case "drizzle":
                return <RainEffect />
            case "snow":
            case "freezing":
                return <SnowEffect />
            case "fog":
                return <FogEffect />
            default:
                return null
        }
    }

    if (loading) {
        return (
            <motion.div
                className="min-h-screen bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <motion.div
                    className="text-white text-2xl font-semibold flex items-center gap-3"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                >
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                    >
                        <RefreshCw className="w-8 h-8" />
                    </motion.div>
                    Loading weather experience...
                </motion.div>
            </motion.div>
        )
    }

    const weatherType = weather
        ? getWeatherType(weather.weather[0]?.main, weather.main.temp, weather.isDay, weather.weather[0]?.code)
        : null
    const vibeInfo = weather ? getVibeMessage(weatherType, weather.main.temp) : null

    return (
        <motion.div
            className={`min-h-screen transition-all duration-1000 ${weather ? getBackgroundClass(weatherType) : "bg-gradient-to-br from-blue-400 to-purple-600"}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
        >
            {weather && renderWeatherEffect(weatherType)}

            <div className="relative z-10 container mx-auto px-4 py-8">
                {/* Header */}
                <motion.header
                    className="text-center mb-8"
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    <motion.h1
                        className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg"
                        animate={{
                            textShadow: [
                                "0 0 20px rgba(255,255,255,0.5)",
                                "0 0 30px rgba(255,255,255,0.8)",
                                "0 0 20px rgba(255,255,255,0.5)",
                            ],
                        }}
                        transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY }}
                    >
                        Live Weather Experience
                    </motion.h1>
                    <motion.p
                        className="text-xl text-white/80 drop-shadow"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        Feel the weather in your soul
                    </motion.p>
                </motion.header>

                {/* Search */}
                <motion.div
                    className="max-w-md mx-auto mb-8"
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                >
                    <div className="flex gap-2">
                        <motion.input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Enter city name..."
                            className="flex-1 px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-200"
                            onKeyPress={(e) => e.key === "Enter" && handleSearch(e)}
                            whileFocus={{ scale: 1.02 }}
                        />
                        <motion.button
                            onClick={handleSearch}
                            className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl border border-white/30 hover:bg-white/30 transition-all duration-200 font-semibold"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            Search
                        </motion.button>
                        {weather && (
                            <motion.button
                                onClick={handleRefresh}
                                className="px-4 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl border border-white/30 hover:bg-white/30 transition-all duration-200"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95, rotate: 180 }}
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.8 }}
                            >
                                <RefreshCw className="w-5 h-5" />
                            </motion.button>
                        )}
                    </div>
                </motion.div>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            className="max-w-md mx-auto mb-8 p-4 bg-red-500/20 backdrop-blur-sm text-white rounded-xl border border-red-400/30"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {weather && vibeInfo && (
                        <motion.div
                            className="max-w-4xl mx-auto"
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.3 }}
                        >
                            {/* Vibe Message */}
                            <motion.div
                                className="bg-white/15 backdrop-blur-xl rounded-3xl p-6 mb-8 border border-white/30 shadow-2xl text-center"
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.6, delay: 0.5 }}
                                whileHover={{ scale: 1.02 }}
                            >
                                <motion.h2
                                    className="text-3xl font-bold text-white mb-3"
                                    animate={{
                                        scale: [1, 1.02, 1],
                                    }}
                                    transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                                >
                                    {vibeInfo.title}
                                </motion.h2>
                                <motion.p
                                    className="text-xl text-white/90 mb-2"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.7 }}
                                >
                                    {vibeInfo.message}
                                </motion.p>
                                <motion.p
                                    className="text-lg text-white/80 italic"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.9 }}
                                >
                                    {vibeInfo.vibe}
                                </motion.p>
                            </motion.div>

                            {/* Main Weather Card */}
                            <motion.div
                                className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 border border-white/20 shadow-2xl"
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.8, delay: 0.6 }}
                                whileHover={{ scale: 1.01 }}
                            >
                                <div className="text-center mb-6">
                                    <motion.h3
                                        className="text-3xl font-bold text-white mb-4 flex items-center justify-center gap-2"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.8 }}
                                    >
                                        <MapPin className="w-8 h-8" />
                                        {weather.name}, {weather.sys?.country}
                                    </motion.h3>

                                    <motion.div
                                        className="flex items-center justify-center mb-6"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ delay: 1, type: "spring", stiffness: 200 }}
                                    >
                                        {getWeatherIcon(weatherType)}
                                    </motion.div>

                                    <motion.div
                                        className="text-7xl font-bold text-white mb-2"
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: 1.2, type: "spring", stiffness: 150 }}
                                    >
                                        {Math.round(weather.main.temp)}°C
                                    </motion.div>

                                    <motion.div
                                        className="text-xl text-white/80 capitalize mb-2"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 1.4 }}
                                    >
                                        {weather.weather[0]?.description}
                                    </motion.div>

                                    <motion.div
                                        className="text-lg text-white/70 flex items-center justify-center gap-2"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 1.6 }}
                                    >
                                        <Thermometer className="w-5 h-5" />
                                        Feels like {Math.round(weather.main.feels_like)}°C
                                    </motion.div>
                                </div>
                            </motion.div>

                            {/* Weather Details Grid */}
                            <motion.div
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 1.8 }}
                            >
                                {[
                                    {
                                        icon: Wind,
                                        title: "Wind",
                                        value: `${weather.wind.speed.toFixed(1)} m/s`,
                                        extra: (
                                            <div className="text-white/70 flex items-center">
                                                <Navigation className="w-4 h-4 mr-1" style={{ transform: `rotate(${weather.wind.deg}deg)` }} />
                                                {weather.wind.deg}°
                                            </div>
                                        ),
                                    },
                                    {
                                        icon: Droplets,
                                        title: "Humidity",
                                        value: `${weather.main.humidity}%`,
                                        extra: (
                                            <div className="text-white/70">
                                                {weather.main.humidity > 70 ? "Muggy" : weather.main.humidity > 40 ? "Comfortable" : "Dry"}
                                            </div>
                                        ),
                                    },
                                    {
                                        icon: Gauge,
                                        title: "Pressure",
                                        value: `${weather.main.pressure} hPa`,
                                        extra: <div className="text-white/70">{weather.main.pressure > 1013 ? "High" : "Low"}</div>,
                                    },
                                    {
                                        icon: Eye,
                                        title: "Visibility",
                                        value: `${(weather.visibility / 1000).toFixed(1)} km`,
                                        extra: (
                                            <div className="text-white/70">
                                                {weather.visibility > 8000 ? "Crystal Clear" : weather.visibility > 5000 ? "Good" : "Limited"}
                                            </div>
                                        ),
                                    },
                                ].map((item, index) => (
                                    <motion.div
                                        key={item.title}
                                        className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 2 + index * 0.1 }}
                                        whileHover={{
                                            scale: 1.05,
                                            backgroundColor: "rgba(255, 255, 255, 0.15)",
                                        }}
                                    >
                                        <div className="flex items-center mb-3">
                                            <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
                                                <item.icon className="w-8 h-8 text-white mr-3" />
                                            </motion.div>
                                            <h4 className="text-lg font-semibold text-white">{item.title}</h4>
                                        </div>
                                        <motion.div
                                            className="text-2xl font-bold text-white mb-1"
                                            animate={{ scale: [1, 1.02, 1] }}
                                            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, delay: index * 0.5 }}
                                        >
                                            {item.value}
                                        </motion.div>
                                        {item.extra}
                                    </motion.div>
                                ))}
                            </motion.div>

                            {/* Immersive Status */}
                            <motion.div
                                className="mt-8 text-center"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 2.5, duration: 0.6 }}
                            >
                                <motion.div
                                    className="bg-white/15 backdrop-blur-xl rounded-2xl p-6 border border-white/30 inline-block"
                                    whileHover={{ scale: 1.05 }}
                                >
                                    <div className="flex items-center justify-center mb-2">
                                        <motion.div
                                            className="w-3 h-3 bg-green-400 rounded-full mr-3"
                                            animate={{
                                                scale: [1, 1.2, 1],
                                                opacity: [1, 0.7, 1],
                                            }}
                                            transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                                        />
                                        <span className="text-white font-semibold">Immersive Weather Experience</span>
                                    </div>
                                    <div className="text-white/80 text-sm">You're experiencing live conditions from {weather.name}</div>
                                </motion.div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    )
}

export default App
