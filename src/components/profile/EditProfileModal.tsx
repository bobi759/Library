import { useEffect, useRef, useState, type FormEvent } from "react";
import type { UserProfile } from "../../hooks/userService";
import "./EditProfileModal.css";

type EditProfileModalProps = {
  user: UserProfile;
  onSave: (user: UserProfile) => void;
  onClose: () => void;
};

export default function EditProfileModal({ user, onSave, onClose }: EditProfileModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Edit a copy, so nothing changes on the page until "Save" is clicked.
  const [draft, setDraft] = useState({
    ...user,
    favoriteGenres: user.favoriteGenres.join(", "),
  });

  // <dialog> must be opened with showModal() to get the backdrop, Esc-to-close and focus trapping.
  useEffect(() => {
    dialogRef.current?.showModal();
    nameInputRef.current?.focus(); // start typing in "Name" instead of focusing the × button
  }, []);

  function update<K extends keyof typeof draft>(field: K, value: (typeof draft)[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSave({
      ...draft,
      name: draft.name.trim(),
      username: user.username, // locked – always keep the original
      bio: draft.bio.trim(),
      favoriteGenres: draft.favoriteGenres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean),
    });
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="edit-profile-title"
      // Esc key
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Click on the dark backdrop (outside the white box)
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <form className="modal__content" onSubmit={handleSubmit}>
        <header className="modal__header">
          <h2 id="edit-profile-title">Edit profile</h2>
          <button type="button" className="modal__close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>

        <div className="modal__body">
          <div className="avatar-field">
            <img className="avatar-field__preview" src={draft.avatar} alt="" />
            <label className="field">
              <span className="field__label">Profile picture URL</span>
              <input
                type="url"
                value={draft.avatar}
                onChange={(e) => update("avatar", e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span className="field__label">Name</span>
            <input
              type="text"
              required
              maxLength={50}
              ref={nameInputRef}
              value={draft.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field__label">Username</span>
            <div className="field__prefixed is-locked">
              <span>@</span>
              <input type="text" value={user.username} readOnly aria-describedby="username-hint" />
              <svg
                className="field__lock"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </div>
            <span id="username-hint" className="field__hint">
              Your username can't be changed
            </span>
          </label>

          <label className="field">
            <span className="field__label">Bio</span>
            <textarea
              rows={3}
              maxLength={200}
              value={draft.bio}
              onChange={(e) => update("bio", e.target.value)}
            />
            <span className="field__hint">{draft.bio.length}/200</span>
          </label>

          <label className="field">
            <span className="field__label">Favourite genres</span>
            <input
              type="text"
              placeholder="Fantasy, Classics, Mystery"
              value={draft.favoriteGenres}
              onChange={(e) => update("favoriteGenres", e.target.value)}
            />
            <span className="field__hint">Separate with commas</span>
          </label>

          <label className="field">
            <span className="field__label">{new Date().getFullYear()} reading goal</span>
            <input
              type="number"
              required
              min={1}
              max={500}
              value={draft.readingGoal}
              onChange={(e) => update("readingGoal", Number(e.target.value))}
            />
            <span className="field__hint">Books you want to read this year</span>
          </label>
        </div>

        <footer className="modal__footer">
          <button type="button" className="profile-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="profile-btn profile-btn--primary">
            Save changes
          </button>
        </footer>
      </form>
    </dialog>
  );
}
