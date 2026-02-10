import React from "react";

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 text-gray-800">
      <h1 className="text-2xl font-bold">Terms & Conditions</h1>
      <p className="mt-3 text-sm text-gray-600">
        By using Redsoil, you agree to provide accurate information and use the
        platform responsibly for blood donation purposes only.
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-gray-600">
        <li>Phone numbers are used only for emergency contact.</li>
        <li>
          We may contact you by email and SMS for urgent alerts and updates.
        </li>
      </ul>

      <h2 className="mt-8 text-xl font-bold">Privacy Policy</h2>
      <p className="mt-3 text-sm text-gray-600">
        We respect your privacy and keep your data secure. We use your
        information only to connect donors and organizations.
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-gray-600">
        <li>Phone is used for emergency situations only.</li>
        <li>Email is used to send account updates and alerts.</li>
        <li>We may send both email and SMS notifications.</li>
      </ul>
    </div>
  );
};

export default Page;
