import ProfileForm from "@/components/profile-form";

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-(family-name:--font-poppins) text-2xl font-semibold text-plum">My Profile</h1>
        <p className="text-sm text-muted-foreground">Update your name, photo and phone number.</p>
      </div>
      <ProfileForm />
    </div>
  );
}