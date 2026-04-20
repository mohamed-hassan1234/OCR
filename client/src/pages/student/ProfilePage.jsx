import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/PageHeader';
import StatusPill from '../../components/StatusPill';

const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="section-band">
      <PageHeader
        eyebrow="Student Profile"
        title="Profile"
        description="Review the student account information currently linked to your result records."
      />

      <section className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-stone-900">{user?.fullName}</h2>
            <p className="mt-2 text-sm text-stone-600">{user?.studentId}</p>
          </div>
          <StatusPill status={user?.status}>{user?.status ? user.status[0].toUpperCase() + user.status.slice(1) : 'Unknown'}</StatusPill>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-stone-500">Class</p>
            <p className="mt-2 text-stone-900">
              {user?.classId?.className ? `${user.classId.className} (${user.classId.classCode})` : 'Not assigned'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-stone-500">Email</p>
            <p className="mt-2 text-stone-900">{user?.email || 'Not set'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-stone-500">Phone</p>
            <p className="mt-2 text-stone-900">{user?.phone || 'Not set'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-stone-500">Gender</p>
            <p className="mt-2 text-stone-900">{user?.gender || 'Not set'}</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProfilePage;
