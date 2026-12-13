import React, { useState, useEffect } from "react";
import api from "../services/api";

function compressProfileImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.onload = (ev) => {
      const rawDataUrl = ev.target.result;
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 400;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(rawDataUrl);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function updateStoredUserPhoto(photo) {
  try {
    const stored = JSON.parse(localStorage.getItem("user") || "null");
    if (stored) {
      stored.profile_photo = photo;
      localStorage.setItem("user", JSON.stringify(stored));
    }
  } catch { /* ignore storage errors */ }
}

function ProfileTab({ user, role, fields }) {
  const storageKey = `profile_photo_${user?.id || role}`;
  const [photo, setPhoto] = useState(() => user?.profile_photo || localStorage.getItem(storageKey) || null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    api.get(`/users/${user.id}/profile-photo`)
      .then((res) => {
        const serverPhoto = res.data?.profile_photo || null;
        if (serverPhoto) {
          setPhoto(serverPhoto);
          localStorage.setItem(storageKey, serverPhoto);
          updateStoredUserPhoto(serverPhoto);
        } else {
          setPhoto(null);
          localStorage.removeItem(storageKey);
          updateStoredUserPhoto(null);
        }
      })
      .catch(() => {});
  }, [user?.id, storageKey]);

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSaving(true);
    setStatusMsg("");
    try {
      const dataUrl = await compressProfileImage(file);
      if (user?.id) {
        await api.put(`/users/${user.id}/profile-photo`, { profile_photo: dataUrl });
      }
      localStorage.setItem(storageKey, dataUrl);
      updateStoredUserPhoto(dataUrl);
      setPhoto(dataUrl);
      setStatusMsg("Photo saved!");
    } catch (err) {
      setStatusMsg(err.response?.data?.error || "Failed to save photo.");
    } finally {
      setSaving(false);
      e.target.value = "";
    }
  };

  const handleRemove = async () => {
    setSaving(true);
    setStatusMsg("");
    try {
      if (user?.id) {
        await api.put(`/users/${user.id}/profile-photo`, { profile_photo: null });
      }
      localStorage.removeItem(storageKey);
      updateStoredUserPhoto(null);
      setPhoto(null);
      setStatusMsg("Photo removed.");
    } catch (err) {
      setStatusMsg(err.response?.data?.error || "Failed to remove photo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", marginBottom: "20px" }}>
      <h3 style={{ marginTop: 0, fontSize: "18px", color: "#042954", borderBottom: "2px solid #f0f1f3", paddingBottom: "12px" }}>
        👤 My Profile
      </h3>
      <div className="uf-profile-layout">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "120px", height: "120px", borderRadius: "50%", border: "3px solid #042954", overflow: "hidden", backgroundColor: "#f0f1f3", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {photo
              ? <img src={photo} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <span style={{ fontSize: "48px" }}>👤</span>}
          </div>
          <label style={{ padding: "8px 16px", backgroundColor: saving ? "#607d8b" : "#042954", color: "white", borderRadius: "4px", cursor: saving ? "wait" : "pointer", fontSize: "13px" }}>
            {saving ? "Saving..." : photo ? "Change Photo" : "Upload Photo"}
            <input type="file" accept="image/*" onChange={handlePhoto} disabled={saving} style={{ display: "none" }} />
          </label>
          {photo && (
            <button onClick={handleRemove} disabled={saving} style={{ padding: "6px 14px", backgroundColor: "#e53935", color: "white", border: "none", borderRadius: "4px", cursor: saving ? "wait" : "pointer", fontSize: "12px" }}>
              Remove
            </button>
          )}
          {statusMsg && (
            <span style={{ fontSize: "12px", color: statusMsg.includes("Failed") ? "#e53935" : "#2e7d32", fontWeight: "bold" }}>
              {statusMsg}
            </span>
          )}
        </div>
        <div className="uf-profile-fields">
          {fields.map(([label, value]) => (
            <div key={label} style={{ padding: "12px", backgroundColor: "#f8faff", borderRadius: "6px", border: "1px solid #e1e8f0", minWidth: 0, wordBreak: "break-word" }}>
              <p style={{ margin: 0, fontSize: "11px", color: "#888", textTransform: "uppercase" }}>{label}</p>
              <p style={{ margin: "4px 0 0", fontWeight: "bold", color: "#042954" }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProfileTab;
