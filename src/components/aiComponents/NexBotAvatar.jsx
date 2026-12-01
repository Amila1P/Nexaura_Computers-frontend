export default function NexBotAvatar({ className = "w-10 h-10" }) {
    return (
        <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"
            className={className}
            aria-label="NexBot AI Assistant"
        >
            {/* Antenna */}
            <line
                x1="32"
                y1="14"
                x2="32"
                y2="8"
                stroke="#10B981"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <circle cx="32" cy="6" r="3.5" fill="#F59E0B" />

            {/* Side Ear Pods */}
            <rect x="6" y="26" width="5" height="14" rx="2.5" fill="#10B981" />
            <rect x="53" y="26" width="5" height="14" rx="2.5" fill="#10B981" />

            {/* Robot Helmet / Head */}
            <rect
                x="11"
                y="14"
                width="42"
                height="38"
                rx="13"
                fill="#141417"
                stroke="#10B981"
                strokeWidth="2.5"
            />

            {/* Dark Glass Visor */}
            <rect
                x="17"
                y="22"
                width="30"
                height="18"
                rx="7"
                fill="#0A0A0B"
                stroke="#27272A"
                strokeWidth="1.5"
            />

            {/* Glowing Emerald Eyes */}
            <circle cx="26" cy="31" r="3.2" fill="#10B981" />
            <circle cx="38" cy="31" r="3.2" fill="#10B981" />
            {/* Eye Highlights */}
            <circle cx="27" cy="29.8" r="1" fill="#FAFAFA" />
            <circle cx="39" cy="29.8" r="1" fill="#FAFAFA" />

            {/* Subtle Tech Smile */}
            <path
                d="M27 45C29 47 35 47 37 45"
                stroke="#F59E0B"
                strokeWidth="2.2"
                strokeLinecap="round"
            />
        </svg>
    );
}