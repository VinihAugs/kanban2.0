import { OrganizationProfile } from "@clerk/nextjs";

const SettingsCatchAllPage = () => {
  return (
    <div className="w-full">
      <OrganizationProfile
        routing="path"
        path="/organization/:id/settings"
        appearance={{
          elements: {
            rootBox: {
              boxShadow: "none",
              width: "100%",
            },
            card: {
              border: "1px solid #e5e5e5",
              boxShadow: "none",
              width: "100%",
            },
          },
        }}
      />
    </div>
  );
};

export default SettingsCatchAllPage;


