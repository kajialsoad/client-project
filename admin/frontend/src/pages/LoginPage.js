import React, { useEffect, useState } from 'react';

//routing
import { Link } from "react-router-dom";

//redux
import { connect } from "react-redux";

//action
import { login } from "../store/admin/action";
import { projectName } from "../util/Config";

const LoginPage = (props) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginType, setLoginType] = useState('admin');

  const [error, setError] = useState({
    email: "",
    password: "",
  });


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      const error = {};
      if (!email) error.email = "Email is Required!";
      if (!password) error.password = "Password is Required!";
      return setError({ ...error });
    }

    sessionStorage.removeItem("isAuth1");
    sessionStorage.removeItem("isAuth2");

    if (loginType === 'admin') {
      // Admin login via Redux action (existing flow)
      const data = { email, password, type: 'admin' };
      props.login(data);
    } else {
      // Staff login — direct call to /staff/login
      try {
        // Automatically detect environment
        const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
        const baseURL = isDevelopment 
          ? "http://localhost:5000/" 
          : "https://admin.luplive.com/api/";
        
        const res = await fetch(`${baseURL}staff/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            key: "BS67Rfb0Tf",
          },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (data.status) {
          // Store token same way as admin (TOKEN key)
          sessionStorage.setItem("TOKEN", data.token);
          sessionStorage.setItem("KEY", "BS67Rfb0Tf");
          sessionStorage.setItem("isAuth", true);
          sessionStorage.setItem("staffInfo", JSON.stringify(data.staff));
          // Redirect to dashboard
          window.location.href = "/admin/dashboard";
        } else {
          setError({ email: data.message || "Login failed", password: "" });
        }
      } catch (err) {
        setError({ email: "Network error: " + err.message, password: "" });
      }
    }
  };

  return (
    <>
      <div className="login-page back__style" style={{ minHeight: "100vh", display: "flex", alignItems: "center" }}>
        <div className="container">
          <div className="row justify-content-md-center">
            <div className="col-md-12 col-lg-4">
              <div className="card login-box-container">
                <div className="card-body">
                  <div className="authent-logo mb-4">
                    <span className="text-danger h1 text-capitalize">
                      {projectName}
                    </span>
                  </div>

                  <div className="d-flex mb-4" style={{ borderRadius: '6px', border: '1px solid #e84393', overflow: 'hidden' }}>
                    <button
                      type="button"
                      className={`btn flex-grow-1 fw-bold`}
                      style={{
                        backgroundColor: loginType === 'admin' ? '#e84393' : 'transparent',
                        color: loginType === 'admin' ? 'white' : '#e84393',
                        borderRadius: '0',
                        border: 'none',
                        boxShadow: 'none'
                      }}
                      onClick={() => setLoginType('admin')}
                    >
                      Admin
                    </button>
                    <button
                      type="button"
                      className={`btn flex-grow-1 fw-bold`}
                      style={{
                        backgroundColor: loginType === 'staff' ? '#e84393' : 'transparent',
                        color: loginType === 'staff' ? 'white' : '#e84393',
                        borderRadius: '0',
                        border: 'none',
                        borderLeft: '1px solid #e84393',
                        boxShadow: 'none'
                      }}
                      onClick={() => setLoginType('staff')}
                    >
                      Staff
                    </button>
                  </div>

                  <div className="authent-text">
                    <p>
                      Enter your {loginType === 'admin' ? 'admin' : 'staff'} email and password to login.
                    </p>
                  </div>

                  <form autoComplete="off">
                    <div className="mb-3">
                      <div className="form-floating">
                        <input
                          type="email"
                          className="form-control"
                          id="floatingInput"
                          placeholder="name@example.com"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (!e.target.value) {
                              return setError({
                                ...error,
                                email: "Email is Required !",
                              });
                            } else {
                              return setError({
                                ...error,
                                email: "",
                              });
                            }
                          }}
                        />
                        <label htmlFor="floatingInput">Email address</label>
                      </div>
                      <div className="mt-2 ml-2 mb-3">
                        {error.email && (
                          <div className="pl-1 text-left pb-1">
                            <span className="text-red font-size-lg">
                              {error.email}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="mb-3">
                      <div className="form-floating">
                        <input
                          type="password"
                          className="form-control"
                          id="floatingPassword"
                          placeholder="Password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (!e.target.value) {
                              return setError({
                                ...error,
                                password: "Password is Required !",
                              });
                            } else {
                              return setError({
                                ...error,
                                password: "",
                              });
                            }
                          }}
                        />
                        <label htmlFor="floatingPassword">Password</label>
                      </div>
                      <div className="mt-2 ml-2 mb-3">
                        {error.password && (
                          <div className="pl-1 text-left pb-1">
                            <span className="text-red">{error.password}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="d-grid">
                      <button
                        type="submit"
                        className="btn btn-danger m-b-xs"
                        onClick={handleSubmit}
                        style={{ backgroundColor: '#e84393', borderColor: '#e84393' }}
                      >
                        {loginType === 'admin' ? 'Admin Sign In' : 'Staff Sign In'}
                      </button>
                    </div>
                  </form>
                  <div className="authent-reg">
                    <p>
                      <Link to="/forgot" className="text-info">
                        Forgot password?
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default connect(null, { login })(LoginPage);
