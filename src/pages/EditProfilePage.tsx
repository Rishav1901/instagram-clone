import React, { useState } from 'react';
import { Formik, Form, Field } from 'formik';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { uploadProfilePictureRequest } from '../api/authApi';
import { FaCamera } from 'react-icons/fa';

const EditProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [avatarPreview, setAvatarPreview] = useState<string>(
    user?.avatar || `https://i.pravatar.cc/150?img=1`
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 20px' }}>
      <div className="ig-card p-4">
        <h4 style={{ fontWeight: 600, marginBottom: 24 }}>Edit profile</h4>

        {/* Avatar picker */}
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 20,
            background: 'var(--ig-surface-2)',
            border: '1px solid var(--ig-border)',
            borderRadius: 'var(--ig-radius)',
            padding: '16px 20px', marginBottom: 24,
          }}
        >
          <div style={{ position: 'relative' }}>
            <img
              src={avatarPreview}
              alt="Avatar"
              style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }}
            />
            <label
              htmlFor="avatar-upload"
              style={{
                position: 'absolute', bottom: 0, right: 0,
                width: 20, height: 20,
                background: 'var(--ig-accent)', color: '#fff',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: '0.65rem',
              }}
            >
              <FaCamera />
            </label>
            <input
              id="avatar-upload"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarChange}
            />
          </div>
          <div>
            <p style={{ fontWeight: 600, marginBottom: 2, fontSize: '0.9rem' }}>{user?.username}</p>
            <label
              htmlFor="avatar-upload"
              style={{ color: 'var(--ig-accent)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}
            >
              Change profile photo
            </label>
          </div>
        </div>

        {/* Profile form */}
        <Formik
          enableReinitialize
          initialValues={{
            name:     user?.name     || '',
            username: user?.username || '',
            bio:      user?.bio      || '',
            email:    user?.email    || '',
            website:  user?.website  || '',
          }}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              if (avatarFile && user?.id) {
                await uploadProfilePictureRequest(user.id, avatarFile);
                setAvatarFile(null);
              }
              await updateUser(values);
              toast.success('Profile saved.');
            } catch (err: any) {
              toast.error(err?.message || 'Failed to save profile.');
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form>
              {[
                { name: 'name',     label: 'Name',     type: 'text'  },
                { name: 'username', label: 'Username', type: 'text'  },
                { name: 'website',  label: 'Website',  type: 'url'   },
                { name: 'email',    label: 'Email',    type: 'email' },
              ].map(({ name, label, type }) => (
                <div key={name} className="mb-3">
                  <label
                    htmlFor={name}
                    style={{ fontWeight: 600, fontSize: '0.875rem', display: 'block', marginBottom: 6 }}
                  >
                    {label}
                  </label>
                  <Field
                    id={name}
                    name={name}
                    type={type}
                    className="form-control"
                    style={{
                      background: 'var(--ig-surface-2)',
                      border: '1px solid var(--ig-border)',
                      color: 'var(--ig-text)',
                      borderRadius: 'var(--ig-radius)',
                    }}
                  />
                </div>
              ))}

              <div className="mb-4">
                <label
                  htmlFor="bio"
                  style={{ fontWeight: 600, fontSize: '0.875rem', display: 'block', marginBottom: 6 }}
                >
                  Bio
                </label>
                <Field
                  as="textarea"
                  id="bio"
                  name="bio"
                  rows={4}
                  className="form-control"
                  style={{
                    background: 'var(--ig-surface-2)',
                    border: '1px solid var(--ig-border)',
                    color: 'var(--ig-text)',
                    borderRadius: 'var(--ig-radius)',
                    resize: 'vertical',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  background: 'var(--ig-accent)', color: '#fff', border: 'none',
                  borderRadius: 'var(--ig-radius)', padding: '8px 20px',
                  fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer',
                }}
              >
                {isSubmitting ? 'Saving…' : 'Submit'}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default EditProfilePage;
