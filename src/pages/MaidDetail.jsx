import { useState } from "react";
import { saveItemAPI, removeSavedItemAPI } from "../services/api";
import ReviewSection from "../components/ReviewSection";
import { handleChatClick } from "../utils/chatHelpers";

const MaidDetail = ({ item, onBack, onChatNow }) => {
  const [activeTab, setActiveTab] = useState("About");
  const [isSaved, setIsSaved] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("savedItems") || "[]");
      return saved.includes(item?._id || item?.id);
    } catch (e) {
      return false;
    }
  });
  const [showCopied, setShowCopied] = useState(false);

  const handleSave = () => {
    const itemId = item._id || item.id;
    const newSavedState = !isSaved;
    setIsSaved(newSavedState);

    // Update local storage instantly
    try {
      const currentList = JSON.parse(
        localStorage.getItem("savedItems") || "[]",
      );
      const newList = newSavedState
        ? [...currentList, itemId]
        : currentList.filter((id) => id !== itemId);
      localStorage.setItem("savedItems", JSON.stringify(newList));
      localStorage.setItem("lastSaveTime", Date.now().toString());
    } catch (e) {}

    // Sync with backend
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      if (newSavedState) {
        saveItemAPI(user.id, "maids", item);
      } else {
        removeSavedItemAPI(user.id, "maids", itemId);
      }
    }
  };

  const handleChatNow = () => {
    handleChatClick(item, onChatNow);
  };

  const handleShare = () => {
    const url = window.location.href;

    const fallbackCopyTextToClipboard = (text) => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
      } catch (err) {}
      document.body.removeChild(textArea);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => {
          setShowCopied(true);
          setTimeout(() => setShowCopied(false), 2000);
        })
        .catch(() => {
          fallbackCopyTextToClipboard(url);
        });
    } else {
      fallbackCopyTextToClipboard(url);
    }
  };

  const tabs = ["About", "Services", "Reviews"];

  const services = [
    { name: "House Cleaning", icon: "🏠", price: "₹3,000/month" },
    { name: "Cooking", icon: "🍳", price: "₹4,000/month" },
    { name: "Laundry", icon: "👕", price: "₹1,500/month" },
    { name: "Utensils", icon: "🍽️", price: "₹1,000/month" },
    { name: "Baby Care", icon: "👶", price: "₹5,000/month" },
    { name: "Elder Care", icon: "👴", price: "₹6,000/month" },
  ];

  const formatShift = (avail) => {
    if (!avail) return "Available";
    const mapping = {
      both: "Full Day",
      morning: "Morning Shift",
      evening: "Evening Shift",
    };
    return (
      mapping[avail.toLowerCase()] ||
      avail.charAt(0).toUpperCase() + avail.slice(1)
    );
  };

  const availability = item.workingHours
    ? [
        {
          day: "Working Schedule",
          time: item.workingHours,
          status: formatShift(item.availability),
        },
      ]
    : [
        {
          day: "Monday - Saturday",
          time: "Time not specified",
          status: "Available",
        },
      ];

  const reviews = [
    {
      name: "Meera Kapoor",
      date: "1 week ago",
      rating: "5.0",
      text: "Very professional and punctual. Excellent cooking skills and keeps the house spotless.",
    },
    {
      name: "Rajesh Kumar",
      date: "2 weeks ago",
      rating: "4.8",
      text: "Reliable and trustworthy. Great with kids and very caring.",
    },
    {
      name: "Anita Desai",
      date: "3 weeks ago",
      rating: "4.9",
      text: "Best maid we have ever had. Highly recommend her services!",
    },
  ];

  const styles = {
    container: {
      minHeight: "100vh",
      background: "#1a1a1a",
      paddingBottom: "80px",
      overflowY: "auto",
    },
    profileSection: {
      position: "relative",
      background:
        "linear-gradient(180deg, #2196f3 0%, #1976d2 50%, #1a1a1a 100%)",
      padding: "60px 16px 80px",
      marginBottom: "0",
    },
    gridOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: `
        linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
      `,
      backgroundSize: "20px 20px",
      pointerEvents: "none",
      zIndex: 1,
    },
    backButton: {
      position: "absolute",
      top: "16px",
      left: "16px",
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      background: "rgba(26, 26, 26, 0.8)",
      backdropFilter: "blur(10px)",
      WebkitBackdropFilter: "blur(10px)",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      zIndex: 10,
    },
    backIcon: {
      width: "20px",
      height: "20px",
      fill: "none",
      stroke: "#ffffff",
      strokeWidth: "2.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
    },
    topRightButtons: {
      position: "absolute",
      top: "16px",
      right: "16px",
      display: "flex",
      gap: "8px",
      zIndex: 10,
    },
    iconButton: {
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      background: "rgba(26, 26, 26, 0.8)",
      backdropFilter: "blur(10px)",
      WebkitBackdropFilter: "blur(10px)",
      border: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
    },
    icon: {
      width: "20px",
      height: "20px",
      fill: "none",
      stroke: "#ffffff",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
    },
    profileImageContainer: {
      display: "flex",
      justifyContent: "center",
      marginBottom: "16px",
      position: "relative",
      zIndex: 2,
    },
    profileImage: {
      width: "100px",
      height: "100px",
      borderRadius: "12px",
      border: "3px solid rgba(255, 255, 255, 0.3)",
      objectFit: "cover",
      boxShadow: "0 4px 16px rgba(0, 0, 0, 0.2)",
    },
    verifiedBadge: {
      position: "absolute",
      bottom: "-2px",
      right: "-3px",
      width: "20px",
      height: "20px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
    },
    profileInfo: {
      textAlign: "center",
      position: "relative",
      zIndex: 2,
    },
    name: {
      fontSize: "20px",
      fontWeight: "700",
      color: "#ffffff",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: "6px",
    },
    meta: {
      fontSize: "12px",
      color: "rgba(255, 255, 255, 0.7)",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: "12px",
      fontWeight: "400",
    },
    statsContainer: {
      display: "flex",
      justifyContent: "center",
      gap: "32px",
      marginTop: "16px",
    },
    statItem: {
      textAlign: "center",
    },
    statValue: {
      fontSize: "16px",
      fontWeight: "700",
      color: "#ffffff",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: "4px",
    },
    statLabel: {
      fontSize: "10px",
      color: "rgba(255, 255, 255, 0.6)",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      fontWeight: "500",
    },
    quickActions: {
      position: "absolute",
      bottom: "-25px",
      left: "16px",
      right: "16px",
      display: "flex",
      gap: "12px",
      zIndex: 10,
    },
    quickActionButton: {
      flex: 1,
      padding: "10px",
      background: "rgba(40, 40, 40, 0.95)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "8px",
      fontSize: "12px",
      fontWeight: "600",
      color: "#ffffff",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      transition: "all 0.2s ease",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
    },
    content: {
      padding: "50px 16px 16px",
    },
    tabs: {
      display: "flex",
      gap: "0",
      borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
      marginBottom: "16px",
      overflowX: "auto",
      scrollbarWidth: "none",
      msOverflowStyle: "none",
      padding: "0 16px",
    },
    tab: {
      padding: "12px 20px",
      fontSize: "13px",
      fontWeight: "500",
      color: "#999999",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: "pointer",
      borderBottom: "2px solid transparent",
      transition: "all 0.2s ease",
      whiteSpace: "nowrap",
      flex: 1,
      textAlign: "center",
    },
    tabActive: {
      color: "#ffffff",
      borderBottom: "2px solid #ffffff",
    },
    sectionTitle: {
      fontSize: "16px",
      fontWeight: "600",
      color: "#ffffff",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: "12px",
    },
    bottomButtons: {
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      padding: "12px 16px 16px",
      background: "rgba(26, 26, 26, 0.7)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderTop: "1px solid rgba(255, 255, 255, 0.1)",
      display: "flex",
      gap: "12px",
      zIndex: 100,
    },
    bottomButton: {
      flex: 1,
      padding: "14px",
      borderRadius: "10px",
      fontSize: "15px",
      fontWeight: "600",
      fontFamily:
        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: "pointer",
      transition: "all 0.2s ease",
    },
    chatButton: {
      background: "transparent",
      border: "1px solid rgba(33, 150, 243, 0.5)",
      color: "#2196f3",
    },
    hireButton: {
      background: "linear-gradient(135deg, #2196f3 0%, #1976d2 100%)",
      border: "none",
      color: "#ffffff",
    },
  };

  return (
    <div style={styles.container}>
      {/* Profile Section */}
      <div style={styles.profileSection}>
        {/* Grid Overlay */}
        <div style={styles.gridOverlay} />

        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div style={styles.topRightButtons}>
          <button style={styles.iconButton} onClick={handleSave}>
            <svg
              style={{
                ...styles.icon,
                fill: isSaved ? "#2196f3" : "none",
                stroke: isSaved ? "#2196f3" : "#ffffff",
              }}
              viewBox="0 0 24 24"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button style={styles.iconButton} onClick={handleShare}>
            {showCopied ? (
              <svg
                style={{ ...styles.icon, stroke: "#2196f3" }}
                viewBox="0 0 24 24"
              >
                <polyline
                  points="20 6 9 17 4 12"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg style={styles.icon} viewBox="0 0 24 24">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            )}
          </button>
        </div>

        <div style={styles.profileImageContainer}>
          <div style={{ position: "relative" }}>
            <img src={item.image} alt={item.name} style={styles.profileImage} />
            {item.verified && (
              <div style={styles.verifiedBadge}>
                <svg
                  viewBox="0 0 24 24"
                  width="100%"
                  height="100%"
                  style={{
                    overflow: "visible",
                    filter: "drop-shadow(0 1.5px 2px rgba(0,0,0,0.4))",
                  }}
                >
                  {/* Perfect rosette background */}
                  <path
                    fill="#2196f3"
                    d="M23 12l-2.44-2.78.34-3.68-3.61-.82-1.89-3.18L12 3 8.6 1.54 6.71 4.72l-3.61.81.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21l3.4 1.46 1.89-3.18 3.61-.82-.34-3.68z"
                  />
                  {/* Perfect check mark shape */}
                  <path
                    fill="#ffffff"
                    d="M10 17l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        <div style={styles.profileInfo}>
          <h1 style={styles.name}>{item.name}</h1>
          <div style={styles.meta}>
            {item.age} years • {item.experience} experience
          </div>

          <div style={styles.statsContainer}>
            <div style={styles.statItem}>
              <div style={styles.statValue}>
                {(item.cookingType || "veg").toUpperCase()}
              </div>
              <div style={styles.statLabel}>Type</div>
            </div>
            <div style={styles.statItem}>
              <div style={styles.statValue}>{item.price}</div>
              <div style={styles.statLabel}>
                {(item.priceBasis || "Monthly").toUpperCase()}
              </div>
            </div>
            <div style={styles.statItem}>
              <div style={styles.statValue}>{item.location}</div>
              <div style={styles.statLabel}>Location</div>
            </div>
          </div>
        </div>

        <div style={styles.quickActions}>
          <button
            style={styles.quickActionButton}
            onClick={() => (window.location.href = `tel:${item.contact}`)}
          >
            <svg
              style={{ ...styles.icon, width: "16px", height: "16px" }}
              viewBox="0 0 24 24"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            Call
          </button>
          <button style={styles.quickActionButton}>
            <svg
              style={{ ...styles.icon, width: "16px", height: "16px" }}
              viewBox="0 0 24 24"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            Message
          </button>
          <button style={styles.quickActionButton}>
            <svg
              style={{ ...styles.icon, width: "16px", height: "16px" }}
              viewBox="0 0 24 24"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Location
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={styles.content}>
        {/* Tabs */}
        <div style={styles.tabs}>
          {tabs.map((tab) => (
            <div
              key={tab}
              style={{
                ...styles.tab,
                ...(activeTab === tab ? styles.tabActive : {}),
              }}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </div>
          ))}
        </div>

        {/* About Section */}
        {activeTab === "About" && (
          <>
            <div style={styles.sectionTitle}>Skills & Expertise</div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
                marginBottom: "20px",
              }}
            >
              {(item.skills || []).map((skill, idx) => (
                <span
                  key={idx}
                  style={{
                    padding: "5px 12px",
                    background: "transparent",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    borderRadius: "4px",
                    fontSize: "11px",
                    fontWeight: "500",
                    color: "#999",
                    fontFamily:
                      "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>

            <div style={styles.sectionTitle}>Languages</div>
            <div
              style={{
                display: "flex",
                gap: "6px",
                marginBottom: "20px",
              }}
            >
              {(item.languages || ["Hindi"]).map((lang, idx) => (
                <span
                  key={idx}
                  style={{
                    padding: "5px 12px",
                    background: "transparent",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    borderRadius: "4px",
                    fontSize: "11px",
                    fontWeight: "500",
                    color: "#999",
                    fontFamily:
                      "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                  }}
                >
                  {lang}
                </span>
              ))}
            </div>

            <div style={styles.sectionTitle}>Availability</div>
            {availability.map((slot, index) => (
              <div
                key={index}
                style={{
                  background: "rgba(30, 30, 30, 0.8)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  borderRadius: "6px",
                  padding: "12px 14px",
                  marginBottom: "8px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#ffffff",
                      fontFamily:
                        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                      marginBottom: "4px",
                    }}
                  >
                    {slot.day}
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#666",
                      fontFamily:
                        "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    }}
                  >
                    {slot.time}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: "600",
                    color: slot.status === "Available" ? "#66bb6a" : "#666",
                    fontFamily:
                      "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  {slot.status}
                </div>
              </div>
            ))}

            <div
              style={{
                background: "rgba(30, 30, 30, 0.8)",
                border: "1px solid rgba(255, 255, 255, 0.06)",
                borderRadius: "6px",
                padding: "12px 14px",
                marginTop: "16px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "600",
                  color: "#666",
                  fontFamily: "'Okra', sans-serif",
                  marginBottom: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                }}
              >
                About {item.name.split(" ")[0]}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#eee",
                  fontFamily: "'Okra', sans-serif",
                  lineHeight: "1.6",
                  whiteSpace: "pre-wrap",
                }}
              >
                {item.description ||
                  `Experienced and reliable domestic help with ${item.experience} of professional experience. Dedicated to maintaining high standards of cleanliness and organization.`}
              </div>

              {item.tasks && (
                <>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#666",
                      fontFamily: "'Okra', sans-serif",
                      marginTop: "16px",
                      marginBottom: "8px",
                      textTransform: "uppercase",
                      letterSpacing: "0.8px",
                    }}
                  >
                    Specific Tasks
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#ccc",
                      fontFamily: "'Okra', sans-serif",
                      lineHeight: "1.6",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {item.tasks}
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* Services Section */}
        {activeTab === "Services" && (
          <>
            <div style={styles.sectionTitle}>Available Services</div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                marginBottom: "16px",
              }}
            >
              {item.skills && item.skills.length > 0 ? (
                item.skills.map((skill, index) => (
                  <div
                    key={index}
                    style={{
                      background: "rgba(30, 30, 30, 0.8)",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                      borderRadius: "6px",
                      padding: "12px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <div
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          background: "#2196f3",
                          flexShrink: 0,
                        }}
                      />
                      <div
                        style={{
                          fontSize: "13px",
                          fontWeight: "500",
                          color: "#fff",
                          fontFamily: "'Okra', sans-serif",
                        }}
                      >
                        {skill}
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        fontWeight: "400",
                        color: "#999",
                        fontFamily: "'Okra', sans-serif",
                      }}
                    >
                      Included
                    </div>
                  </div>
                ))
              ) : (
                <div
                  style={{
                    color: "#999",
                    fontSize: "13px",
                    fontFamily: "'Okra', sans-serif",
                  }}
                >
                  No specific services listed.
                </div>
              )}
            </div>

            <div
              style={{
                background: "rgba(30, 30, 30, 0.8)",
                border: "1px solid rgba(255, 255, 255, 0.06)",
                borderRadius: "6px",
                padding: "12px 14px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "600",
                  color: "#666",
                  fontFamily:
                    "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                  marginBottom: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                }}
              >
                Package Deals
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#999",
                  fontFamily:
                    "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                  lineHeight: "1.8",
                }}
              >
                Combine 2 services: Save 10%
                <br />
                Combine 3+ services: Save 15%
                <br />
                Monthly advance payment: Additional 5% off
              </div>
            </div>
          </>
        )}

        {/* Reviews Section */}
        {activeTab === "Reviews" && (
          <ReviewSection itemId={item._id || item.id} type="maid" />
        )}
      </div>

      {/* Bottom Buttons */}
      <div style={styles.bottomButtons}>
        <button
          style={{ ...styles.bottomButton, ...styles.chatButton }}
          onClick={handleChatNow}
        >
          Chat Now
        </button>
        <button style={{ ...styles.bottomButton, ...styles.hireButton }}>
          Hire Now
        </button>
      </div>
    </div>
  );
};

export default MaidDetail;
