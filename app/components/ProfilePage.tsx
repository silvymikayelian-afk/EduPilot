"use client";
import { useState, useEffect } from "react";
import { supabaseClient } from "../../supabaseClient";

interface ProfilePageProps {
  user: any;
  onBack: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onBack }) => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    setLoading(true);
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (data) {
      setProfile(data);
      setFormData(data);
      setError("");
    } else if (error) {
      console.error("Error fetching profile:", error);
    }
    setLoading(false);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const { error } = await supabaseClient
      .from("profiles")
      .update(formData)
      .eq("user_id", user.id);

    if (error) {
      setError("Error updating profile: " + error.message);
    } else {
      setSuccess("Profile updated successfully!");
      setProfile(formData);
      setEditing(false);
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 60, textAlign: "center" }}>
        <div style={{
          width: 40,
          height: 40,
          border: "4px solid #e5e7eb",
          borderTopColor: "#0070f3",
          borderRadius: "50%",
          margin: "0 auto",
          animation: "spin 1s linear infinite"
        }}></div>
        <p style={{ marginTop: 16, color: "#6b7280" }}>Loading profile...</p>
      </div>
    );
  }

  return (
    <div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div style={{ marginBottom: 24 }}>
        <button
          onClick={onBack}
          style={{
            padding: "12px 24px",
            background: "linear-gradient(135deg, #6b7280 0%, #4b5563 100%)",
            color: "white",
            border: "none",
            borderRadius: 12,
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 600,
            boxShadow: "0 4px 15px rgba(107, 114, 128, 0.3)",
            transition: "transform 0.2s"
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
          onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
        >
          ← Back to Dashboard
        </button>
      </div>

      {error && (
        <div style={{
          padding: 12,
          backgroundColor: "#fee2e2",
          border: "1px solid #ef4444",
          borderRadius: 8,
          color: "#991b1b",
          marginBottom: 20
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          padding: 12,
          backgroundColor: "#d1fae5",
          border: "1px solid #10b981",
          borderRadius: 8,
          color: "#065f46",
          marginBottom: 20
        }}>
          {success}
        </div>
      )}

      <div style={{
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        padding: 40,
        borderRadius: 20,
        boxShadow: "0 10px 40px rgba(0,0,0,0.1)"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 30
        }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: 28, 
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: 800
          }}>👤 My Profile</h2>
          <button
            onClick={() => setEditing(!editing)}
            style={{
              padding: "12px 24px",
              background: editing 
                ? "linear-gradient(135deg, #6b7280 0%, #4b5563 100%)" 
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: 12,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
              boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
              transition: "transform 0.2s"
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
          >
            {editing ? "✕ Cancel" : "✏️ Edit Profile"}
          </button>
        </div>

        {!editing ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
            <div style={{
              textAlign: "center",
              gridColumn: "1 / -1",
              marginBottom: 20
            }}>
              <img
                src={profile?.avatar_url || "https://via.placeholder.com/150"}
                alt="Profile"
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "4px solid #0070f3"
                }}
              />
            </div>

            <InfoField label="Name" value={user.name} />
            <InfoField label="Email" value={user.email} />
            <InfoField label="Role" value={user.role} />
            <InfoField label="Bio" value={profile?.bio} fullWidth />
            <InfoField label="Phone" value={profile?.phone} />
            <InfoField label="Date of Birth" value={profile?.date_of_birth} />
            <InfoField label="Address" value={profile?.address} />
            <InfoField label="City" value={profile?.city} />
            <InfoField label="Country" value={profile?.country} />
            
            {user.role === "Student" && (
              <>
                <InfoField label="Grade Level" value={profile?.grade_level} />
                <InfoField label="Graduation Year" value={profile?.graduation_year} />
                <InfoField label="Parent Contact" value={profile?.parent_contact} />
                <InfoField label="Emergency Phone" value={profile?.emergency_phone} />
              </>
            )}

            {user.role === "Teacher" && (
              <>
                <InfoField label="Subject" value={profile?.subject} />
                <InfoField label="Department" value={profile?.department} />
                <InfoField label="Specialization" value={profile?.specialization} />
                <InfoField label="Office Hours" value={profile?.office_hours} />
              </>
            )}
          </div>
        ) : (
          <form onSubmit={handleUpdate}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
              <FormField
                label="Avatar URL"
                value={formData.avatar_url || ""}
                onChange={(value) => setFormData({ ...formData, avatar_url: value })}
                fullWidth
              />
              <FormField
                label="Bio"
                value={formData.bio || ""}
                onChange={(value) => setFormData({ ...formData, bio: value })}
                fullWidth
                multiline
              />
              <FormField
                label="Phone"
                value={formData.phone || ""}
                onChange={(value) => setFormData({ ...formData, phone: value })}
              />
              <FormField
                label="Date of Birth"
                type="date"
                value={formData.date_of_birth || ""}
                onChange={(value) => setFormData({ ...formData, date_of_birth: value })}
              />
              <FormField
                label="Address"
                value={formData.address || ""}
                onChange={(value) => setFormData({ ...formData, address: value })}
              />
              <FormField
                label="City"
                value={formData.city || ""}
                onChange={(value) => setFormData({ ...formData, city: value })}
              />
              <FormField
                label="Country"
                value={formData.country || ""}
                onChange={(value) => setFormData({ ...formData, country: value })}
              />

              {user.role === "Student" && (
                <>
                  <FormField
                    label="Grade Level"
                    value={formData.grade_level || ""}
                    onChange={(value) => setFormData({ ...formData, grade_level: value })}
                  />
                  <FormField
                    label="Graduation Year"
                    type="number"
                    value={formData.graduation_year || ""}
                    onChange={(value) => setFormData({ ...formData, graduation_year: value })}
                  />
                  <FormField
                    label="Parent Contact"
                    value={formData.parent_contact || ""}
                    onChange={(value) => setFormData({ ...formData, parent_contact: value })}
                  />
                  <FormField
                    label="Emergency Phone"
                    value={formData.emergency_phone || ""}
                    onChange={(value) => setFormData({ ...formData, emergency_phone: value })}
                  />
                </>
              )}

              {user.role === "Teacher" && (
                <>
                  <FormField
                    label="Subject"
                    value={formData.subject || ""}
                    onChange={(value) => setFormData({ ...formData, subject: value })}
                  />
                  <FormField
                    label="Department"
                    value={formData.department || ""}
                    onChange={(value) => setFormData({ ...formData, department: value })}
                  />
                  <FormField
                    label="Specialization"
                    value={formData.specialization || ""}
                    onChange={(value) => setFormData({ ...formData, specialization: value })}
                  />
                  <FormField
                    label="Office Hours"
                    value={formData.office_hours || ""}
                    onChange={(value) => setFormData({ ...formData, office_hours: value })}
                  />
                </>
              )}
            </div>

            <button
              type="submit"
              style={{
                marginTop: 30,
                padding: "14px 36px",
                background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                color: "white",
                border: "none",
                borderRadius: 12,
                cursor: "pointer",
                fontSize: 15,
                fontWeight: 700,
                boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                transition: "transform 0.2s"
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              💾 Save Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

const InfoField: React.FC<{ label: string; value: any; fullWidth?: boolean }> = ({ label, value, fullWidth }) => (
  <div style={{ gridColumn: fullWidth ? "1 / -1" : "auto" }}>
    <p style={{
      margin: "0 0 4px 0",
      fontSize: 12,
      color: "#6b7280",
      fontWeight: 600,
      textTransform: "uppercase"
    }}>
      {label}
    </p>
    <p style={{
      margin: 0,
      fontSize: 16,
      color: "#1f2937"
    }}>
      {value || "Not set"}
    </p>
  </div>
);

const FormField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  fullWidth?: boolean;
  multiline?: boolean;
}> = ({ label, value, onChange, type = "text", fullWidth, multiline }) => (
  <div style={{ gridColumn: fullWidth ? "1 / -1" : "auto" }}>
    <label style={{
      display: "block",
      marginBottom: 8,
      fontSize: 14,
      fontWeight: 500,
      color: "#374151"
    }}>
      {label}
    </label>
    {multiline ? (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        style={{
          width: "100%",
          padding: "10px 12px",
          borderRadius: 8,
          border: "1px solid #d1d5db",
          fontSize: 14,
          outline: "none",
          boxSizing: "border-box",
          fontFamily: "inherit"
        }}
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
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
    )}
  </div>
);

export default ProfilePage;
