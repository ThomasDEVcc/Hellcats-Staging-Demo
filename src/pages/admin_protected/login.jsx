import React from "react";
import Image from "next/image";
import { useRouter } from "next/router";

const PasswordProtectPage = () => {
  const router = useRouter();
  const error = router.query.error;

  return (
    <div className="container">
      <div className="grid place-content-center min-h-screen">
        <div className="flex flex-col items-center gap-4" style={{ textAlign: "center", paddingTop: "100px" }}>
          <h1 className="text-2xl">Login page </h1>
          <Image src={`${process.env.NEXT_PUBLIC_PREFIX}/images/v2/hellcats_logo.png`} alt="" width={250} height={120} />
          <p className="defaultParagraph">Enter Password:</p>
          <form action={`${process.env.NEXT_PUBLIC_PREFIX}/api/helpers/password-protect`} method="post">
            <div className="form-control">
              {error && (
                <label className="label">
                  <span className="label-text text-error">{error}</span>
                </label>
              )}
              <div className="input-group">
                <input type="text" name="password" className="input input-bordered" />
                <br />
                <button className="btn">Login</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
export default PasswordProtectPage;
