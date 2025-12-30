"use client";
import { useEffect, useState } from "react";
import { supabaseClient } from "../../supabaseClient";
import Image from "next/image";

interface HomeworkProps {
  id: number;
  lessons: string;
  homework: string;
  profiles: string;
  users: string;
}

interface LessonProps {
  id: number;
  [key: string]: any;
}

interface UserProps {
  id: number;
  [key: string]: any;
}

interface ProfileProps {
  id: number;
  user_id?: number;
  bio?: string;
  avatar_url?: string;
  phone?: string;
  date_of_birth?: string;
  address?: string;
  city?: string;
  country?: string;
  grade_level?: string;
  subject?: string;
  graduation_year?: string;
  department?: string;
  office_hours?: string;
  specialization?: string;
  parent_contact?: string;
  emergency_phone?: string;
  [key: string]: any;
}

type TableName = "homework" | "lessons" | "users" | "profiles";

const EduPilot: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TableName>("homework");
  const [homeworkData, setHomeworkData] = useState<HomeworkProps[]>([]);
  const [lessonsData, setLessonsData] = useState<LessonProps[]>([]);
  const [usersData, setUsersData] = useState<UserProps[]>([]);
  const [profilesData, setProfilesData] = useState<ProfileProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  const [homeworkForm, setHomeworkForm] = useState({
    lessons: "",
    homework: "",
    profiles: "",
    users: "",
  });

  const [lessonForm, setLessonForm] = useState<any>({});
  const [userForm, setUserForm] = useState<any>({});
  const [profileForm, setProfileForm] = useState<any>({
    user_id: "",
    bio: "",
    avatar_url: "https://via.placeholder.com/100",
    phone: "",
    date_of_birth: "",
    address: "",
    city: "",
    country: "",
    grade_level: "",
    subject: "",
    graduation_year: "",
    department: "",
    office_hours: "",
    specialization: "",
    parent_contact: "",
    emergency_phone: ""
  });

  const fetchData = async (table: TableName) => {
    setLoading(true);
    const { data: rows, error } = await supabaseClient
      .from(table)
      .select("*");
    
    if (error) {
      console.error(`Error fetching ${table}:`, error);
      setError(error.message);
      setLoading(false);
      return;
    }
    
    console.log(`${table} data received:`, rows);
    
    switch(table) {
      case "homework":
        setHomeworkData((rows as HomeworkProps[]) || []);
        break;
      case "lessons":
        setLessonsData((rows as LessonProps[]) || []);
        if (rows && rows.length > 0) {
          const sampleRow: any = {};
          Object.keys(rows[0]).forEach(key => {
            if (key !== 'id') sampleRow[key] = '';
          });
          setLessonForm(sampleRow);
        }
        break;
      case "users":
        setUsersData((rows as UserProps[]) || []);
        if (rows && rows.length > 0) {
          const sampleRow: any = {};
          Object.keys(rows[0]).forEach(key => {
            if (key !== 'id') sampleRow[key] = '';
          });
          setUserForm(sampleRow);
        }
        break;
      case "profiles":
        setProfilesData((rows as ProfileProps[]) || []);
        break;
    }
    setLoading(false);
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    fetchData("homework");
    fetchData("lessons");
    fetchData("users");
    fetchData("profiles");
  }, []);

  const handleHomeworkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabaseClient
      .from("homework")
      .insert([homeworkForm]);

    if (error) {
      alert("Error adding homework: " + error.message);
      return;
    }

    setHomeworkForm({ lessons: "", homework: "", profiles: "", users: "" });
    setShowForm(false);
    fetchData("homework");
  };

  const handleLessonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabaseClient
      .from("lessons")
      .insert([lessonForm]);

    if (error) {
      alert("Error adding lesson: " + error.message);
      return;
    }

    const resetForm: any = {};
    Object.keys(lessonForm).forEach(key => resetForm[key] = '');
    setLessonForm(resetForm);
    setShowForm(false);
    fetchData("lessons");
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabaseClient
      .from("users")
      .insert([userForm]);

    if (error) {
      alert("Error adding user: " + error.message);
      return;
    }

    const resetForm: any = {};
    Object.keys(userForm).forEach(key => resetForm[key] = '');
    setUserForm(resetForm);
    setShowForm(false);
    fetchData("users");
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabaseClient
      .from("profiles")
      .insert([profileForm]);

    if (error) {
      alert("Error adding profile: " + error.message);
      return;
    }

    const resetForm: any = {};
    Object.keys(profileForm).forEach(key => resetForm[key] = '');
    setProfileForm(resetForm);
    setShowForm(false);
    fetchData("profiles");
  };

  const tabIcons: Record<TableName, string> = {
    homework: "📝",
    lessons: "📖",
    users: "👥",
    profiles: "👤"
  };

  const getProfilesTabLabel = () => {
    if (!currentUser) return "Profiles";
    if (currentUser.role === "Student") return "Teachers";
    if (currentUser.role === "Teacher") return "Students";
    return "All Profiles";
  };

  const getFilteredProfiles = () => {
    if (!currentUser) return profilesData;
    
    // Admin sees all profiles
    if (currentUser.role === "Admin") {
      return profilesData;
    }
    
    // Get all users to filter profiles
    const teacherProfiles = profilesData.filter(profile => {
      const user = usersData.find(u => u.id === profile.user_id);
      return user?.role === "Teacher";
    });
    
    const studentProfiles = profilesData.filter(profile => {
      const user = usersData.find(u => u.id === profile.user_id);
      return user?.role === "Student";
    });
    
    // Students see only teacher profiles
    if (currentUser.role === "Student") {
      return teacherProfiles;
    }
    
    // Teachers see only student profiles
    if (currentUser.role === "Teacher") {
      return studentProfiles;
    }
    
    return profilesData;
  };

  const canAddProfile = () => {
    // Only admins can add profiles
    return currentUser?.role === "Admin";
  };

  const getCurrentData = () => {
    switch(activeTab) {
      case "homework": return homeworkData;
      case "lessons": return lessonsData;
      case "users": return usersData;
      case "profiles": return getFilteredProfiles();
    }
  };

  const renderGenericForm = (formData: any, setFormData: any, onSubmit: any, tableName: string) => {
    const fields = Object.keys(formData);
    
    if (fields.length === 0) {
      return (
        <div style={{
          padding: 20,
          backgroundColor: "#fef3c7",
          borderRadius: 12,
          marginBottom: 20,
          border: "1px solid #fbbf24"
        }}>
          <p style={{ margin: 0, color: "#92400e" }}>
            ⚠️ No data structure found. Add a row manually in Supabase first, then refresh this page.
          </p>
        </div>
      );
    }

    return (
      <form onSubmit={onSubmit} style={{
        marginBottom: 20,
        padding: 30,
        backgroundColor: "#fff",
        borderRadius: 12,
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 20
        }}>
          {fields.map(field => (
            <div key={field}>
              <label style={{
                display: 'block',
                marginBottom: 8,
                textTransform: 'capitalize',
                fontWeight: 500,
                color: "#374151",
                fontSize: 14
              }}>
                {field.replace(/_/g, ' ')}
              </label>
              <input
                type="text"
                value={formData[field]}
                onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                  outline: "none",
                  transition: "border-color 0.2s",
                  boxSizing: "border-box"
                }}
              />
            </div>
          ))}
        </div>
        <button
          type="submit"
          style={{
            marginTop: 20,
            padding: "12px 24px",
            backgroundColor: "#10b981",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 14,
            transition: "background-color 0.2s"
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#059669"}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#10b981"}
        >
          Add {tableName}
        </button>
      </form>
    );
  };

  const renderProfileCard = (profile: ProfileProps) => {
    const user = usersData.find(u => u.id === profile.user_id);
    
    return (
      <div
        key={profile.id}
        style={{
          backgroundColor: "#fff",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          transition: "transform 0.2s, box-shadow 0.2s"
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.transform = "translateY(-2px)";
          e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
        }}
      >
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 16 }}>
          <Image
            src={profile.avatar_url || "https://via.placeholder.com/100"}
            alt={user?.name || `Profile ${profile.id}`}
            width={80}
            height={80}
            unoptimized
            style={{ borderRadius: 12, objectFit: "cover" }}
          />
          <div style={{ flex: 1 }}>
            <h3 style={{
              margin: "0 0 4px 0",
              fontSize: 18,
              color: "#1f2937",
              fontWeight: 600
            }}>
              {user?.name || "Unknown User"}
            </h3>
            <p style={{
              margin: "0 0 8px 0",
              fontSize: 14,
              color: "#6b7280",
              fontWeight: 500
            }}>
              {user?.role || "N/A"}
            </p>
            <p style={{
              margin: 0,
              fontSize: 14,
              color: "#374151"
            }}>
              {user?.email || "No email"}
            </p>
          </div>
        </div>
        
        <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: 16 }}>
          {profile.bio && (
            <p style={{
              margin: "0 0 12px 0",
              fontSize: 14,
              color: "#374151",
              fontStyle: "italic"
            }}>
              {profile.bio}
            </p>
          )}
          
          {profile.phone && (
            <p style={{
              margin: "0 0 8px 0",
              fontSize: 14,
              color: "#374151"
            }}>
              <strong style={{ color: "#1f2937" }}>📱 Phone:</strong> {profile.phone}
            </p>
          )}
          
          {user?.role === "Student" && (
            <>
              {profile.grade_level && (
                <p style={{
                  margin: "0 0 8px 0",
                  fontSize: 14,
                  color: "#374151"
                }}>
                  <strong style={{ color: "#1f2937" }}>🎓 Grade Level:</strong> {profile.grade_level}
                </p>
              )}
              {profile.graduation_year && (
                <p style={{
                  margin: "0 0 8px 0",
                  fontSize: 14,
                  color: "#374151"
                }}>
                  <strong style={{ color: "#1f2937" }}>📅 Graduation Year:</strong> {profile.graduation_year}
                </p>
              )}
              {profile.parent_contact && (
                <p style={{
                  margin: "0 0 8px 0",
                  fontSize: 14,
                  color: "#374151"
                }}>
                  <strong style={{ color: "#1f2937" }}>👨‍👩‍👦 Parent Contact:</strong> {profile.parent_contact}
                </p>
              )}
            </>
          )}
          
          {user?.role === "Teacher" && (
            <>
              {profile.subject && (
                <p style={{
                  margin: "0 0 8px 0",
                  fontSize: 14,
                  color: "#374151"
                }}>
                  <strong style={{ color: "#1f2937" }}>📚 Subject:</strong> {profile.subject}
                </p>
              )}
              {profile.department && (
                <p style={{
                  margin: "0 0 8px 0",
                  fontSize: 14,
                  color: "#374151"
                }}>
                  <strong style={{ color: "#1f2937" }}>🏢 Department:</strong> {profile.department}
                </p>
              )}
              {profile.office_hours && (
                <p style={{
                  margin: "0 0 8px 0",
                  fontSize: 14,
                  color: "#374151"
                }}>
                  <strong style={{ color: "#1f2937" }}>🕐 Office Hours:</strong> {profile.office_hours}
                </p>
              )}
              {profile.specialization && (
                <p style={{
                  margin: "0 0 8px 0",
                  fontSize: 14,
                  color: "#374151"
                }}>
                  <strong style={{ color: "#1f2937" }}>⭐ Specialization:</strong> {profile.specialization}
                </p>
              )}
            </>
          )}
          
          {profile.address && (
            <p style={{
              margin: "0 0 8px 0",
              fontSize: 14,
              color: "#374151"
            }}>
              <strong style={{ color: "#1f2937" }}>📍 Address:</strong> {profile.address}
              {profile.city && `, ${profile.city}`}
              {profile.country && `, ${profile.country}`}
            </p>
          )}
          
          {profile.date_of_birth && (
            <p style={{
              margin: "0 0 8px 0",
              fontSize: 14,
              color: "#374151"
            }}>
              <strong style={{ color: "#1f2937" }}>🎂 Date of Birth:</strong> {profile.date_of_birth}
            </p>
          )}
        </div>
      </div>
    );
  };

  const renderGenericTable = (data: any[], tableName: string) => {
    if (data.length === 0) {
      return (
        <div style={{
          padding: 60,
          textAlign: "center",
          backgroundColor: "#fff",
          borderRadius: 12,
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
        }}>
          <div style={{
            fontSize: 48,
            marginBottom: 16
          }}>📋</div>
          <h3 style={{
            margin: "0 0 8px 0",
            fontSize: 18,
            color: "#1f2937"
          }}>No {tableName} found</h3>
          <p style={{
            margin: 0,
            color: "#6b7280",
            fontSize: 14
          }}>Click "Add New {tableName}" to get started!</p>
        </div>
      );
    }

    return (
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        gap: 20
      }}>
        {data.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: "#fff",
              padding: 20,
              borderRadius: 12,
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              transition: "transform 0.2s, box-shadow 0.2s"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
            }}
          >
            {Object.keys(item).map(key => (
              <p key={key} style={{
                margin: "8px 0",
                fontSize: 14,
                color: "#374151"
              }}>
                <strong style={{ color: "#1f2937" }}>{key.replace(/_/g, ' ')}:</strong>{" "}
                {String(item[key])}
              </p>
            ))}
          </div>
        ))}
      </div>
    );
  };

  if (loading && homeworkData.length === 0) {
    return (
      <div style={{
        padding: 60,
        textAlign: "center",
        backgroundColor: "#fff",
        borderRadius: 12,
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
      }}>
        <div style={{
          width: 40,
          height: 40,
          border: "4px solid #e5e7eb",
          borderTopColor: "#0070f3",
          borderRadius: "50%",
          margin: "0 auto 16px",
          animation: "spin 1s linear infinite"
        }}></div>
        <p style={{ margin: 0, color: "#6b7280" }}>Loading data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        padding: 20,
        backgroundColor: "#fee2e2",
        border: "1px solid #ef4444",
        borderRadius: 12,
        color: "#991b1b"
      }}>
        ❌ Error: {error}
      </div>
    );
  }

  return (
    <div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
      
      <div style={{
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        borderRadius: 16,
        padding: 12,
        marginBottom: 24,
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        display: "flex",
        gap: 8,
        flexWrap: "wrap"
      }}>
        {(["lessons", "homework", "users", "profiles"] as TableName[]).map(tab => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setShowForm(false);
            }}
            style={{
              padding: "14px 24px",
              background: activeTab === tab 
                ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" 
                : "transparent",
              color: activeTab === tab ? "white" : "#6b7280",
              border: "none",
              borderRadius: 12,
              cursor: "pointer",
              textTransform: "capitalize",
              fontWeight: activeTab === tab ? 700 : 500,
              fontSize: 14,
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              gap: 8,
              boxShadow: activeTab === tab ? "0 4px 15px rgba(102, 126, 234, 0.3)" : "none"
            }}
            onMouseOver={(e) => {
              if (activeTab !== tab) {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
              }
            }}
            onMouseOut={(e) => {
              if (activeTab !== tab) {
                e.currentTarget.style.backgroundColor = "transparent";
              }
            }}
          >
            <span style={{ fontSize: 20 }}>{tabIcons[tab]}</span>
            {tab === "profiles" ? getProfilesTabLabel() : tab}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: 24 }}>
        {(activeTab !== "profiles" || canAddProfile()) && (
          <button
            onClick={() => setShowForm(!showForm)}
            style={{
              padding: "14px 28px",
              background: showForm 
                ? "#6b7280" 
                : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              border: "none",
              borderRadius: 12,
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 14,
              transition: "all 0.2s",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              boxShadow: showForm ? "none" : "0 4px 15px rgba(16, 185, 129, 0.3)"
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
          >
            <span style={{ fontSize: 18 }}>{showForm ? "✕" : "➕"}</span>
            {showForm ? "Cancel" : `Add New ${activeTab}`}
          </button>
        )}
      </div>

      {showForm && (
        <>
          {activeTab === "homework" && (
            <form onSubmit={handleHomeworkSubmit} style={{
              marginBottom: 24,
              padding: 30,
              backgroundColor: "#fff",
              borderRadius: 12,
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: 20
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: 8,
                    fontWeight: 500,
                    color: "#374151",
                    fontSize: 14
                  }}>Lessons</label>
                  <input
                    type="text"
                    value={homeworkForm.lessons}
                    onChange={(e) => setHomeworkForm({ ...homeworkForm, lessons: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 14,
                      outline: "none",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: 8,
                    fontWeight: 500,
                    color: "#374151",
                    fontSize: 14
                  }}>Homework</label>
                  <input
                    type="text"
                    value={homeworkForm.homework}
                    onChange={(e) => setHomeworkForm({ ...homeworkForm, homework: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 14,
                      outline: "none",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: 8,
                    fontWeight: 500,
                    color: "#374151",
                    fontSize: 14
                  }}>Profile Image URL</label>
                  <input
                    type="text"
                    value={homeworkForm.profiles}
                    onChange={(e) => setHomeworkForm({ ...homeworkForm, profiles: e.target.value })}
                    required
                    placeholder="https://via.placeholder.com/100"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 14,
                      outline: "none",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: 8,
                    fontWeight: 500,
                    color: "#374151",
                    fontSize: 14
                  }}>Users</label>
                  <input
                    type="text"
                    value={homeworkForm.users}
                    onChange={(e) => setHomeworkForm({ ...homeworkForm, users: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 14,
                      outline: "none",
                      boxSizing: "border-box"
                    }}
                  />
                </div>
              </div>
              <button
                type="submit"
                style={{
                  marginTop: 20,
                  padding: "12px 24px",
                  backgroundColor: "#10b981",
                  color: "white",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 14,
                  transition: "background-color 0.2s"
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#059669"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#10b981"}
              >
                Add Homework
              </button>
            </form>
          )}
          {activeTab === "lessons" && renderGenericForm(lessonForm, setLessonForm, handleLessonSubmit, "Lesson")}
          {activeTab === "users" && renderGenericForm(userForm, setUserForm, handleUserSubmit, "User")}
          {activeTab === "profiles" && renderGenericForm(profileForm, setProfileForm, handleProfileSubmit, "Profile")}
        </>
      )}

      {activeTab === "homework" && homeworkData.length > 0 ? (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
          gap: 20
        }}>
          {homeworkData.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: "#fff",
                padding: 20,
                borderRadius: 12,
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                transition: "transform 0.2s, box-shadow 0.2s"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
              }}
            >
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <Image
                  src={item.profiles}
                  alt={`Profile ${item.id}`}
                  width={80}
                  height={80}
                  unoptimized
                  style={{ borderRadius: 12, objectFit: "cover" }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{
                    margin: "0 0 8px 0",
                    fontSize: 12,
                    color: "#6b7280",
                    fontWeight: 500
                  }}>ID: {item.id}</p>
                  <p style={{
                    margin: "0 0 8px 0",
                    fontSize: 14,
                    color: "#374151"
                  }}>
                    <strong style={{ color: "#1f2937" }}>📖 Lessons:</strong>{" "}
                    {item.lessons}
                  </p>
                  <p style={{
                    margin: "0 0 8px 0",
                    fontSize: 14,
                    color: "#374151"
                  }}>
                    <strong style={{ color: "#1f2937" }}>✏️ Homework:</strong>{" "}
                    {item.homework}
                  </p>
                  <p style={{
                    margin: 0,
                    fontSize: 14,
                    color: "#374151"
                  }}>
                    <strong style={{ color: "#1f2937" }}>👤 Users:</strong>{" "}
                    {item.users}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === "homework" ? (
        <div style={{
          padding: 60,
          textAlign: "center",
          backgroundColor: "#fff",
          borderRadius: 12,
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
          <h3 style={{
            margin: "0 0 8px 0",
            fontSize: 18,
            color: "#1f2937"
          }}>No homework found</h3>
          <p style={{
            margin: 0,
            color: "#6b7280",
            fontSize: 14
          }}>Click "Add New homework" to get started!</p>
        </div>
      ) : activeTab === "profiles" ? (
        getFilteredProfiles().length > 0 ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
            gap: 20
          }}>
            {getFilteredProfiles().map(profile => renderProfileCard(profile))}
          </div>
        ) : (
          <div style={{
            padding: 60,
            textAlign: "center",
            backgroundColor: "#fff",
            borderRadius: 12,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>👤</div>
            <h3 style={{
              margin: "0 0 8px 0",
              fontSize: 18,
              color: "#1f2937"
            }}>No profiles found</h3>
            <p style={{
              margin: 0,
              color: "#6b7280",
              fontSize: 14
            }}>
              {canAddProfile() ? "Click \"Add New profiles\" to get started!" : "No profiles available to view."}
            </p>
          </div>
        )
      ) : (
        renderGenericTable(getCurrentData()!, activeTab)
      )}
    </div>
  );
};

export default EduPilot;
