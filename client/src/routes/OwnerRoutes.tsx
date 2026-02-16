import RoleGuard from "@/guards/RoleGuard";

const OwnerRoute = ({ children }: { children: JSX.Element }) => {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      {children}
    </RoleGuard>
  );
};

export default OwnerRoute;
