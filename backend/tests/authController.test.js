import * as chai from "chai";
import request from "supertest";
import app from "../server.js";
import user from "../models/user.js";
import sinon from "sinon";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const { expect } = chai;

describe("Auth Controller", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("should register a new user successfully", async () => {
    const fakeUser = { _id: "123", name: "Test", email: "test@test.com", password: "hashed" };
    sandbox.stub(user, "findOne").resolves(null);
    sandbox.stub(user, "create").resolves(fakeUser);
    sandbox.stub(bcrypt, "hash").resolves("hashedpassword");
    sandbox.stub(jwt, "sign").returns("fakeToken");

    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test", email: "test@test.com", password: "123456" });

    expect(res.status).to.equal(201);
    expect(res.body).to.have.property("email", "test@test.com");
  });

  it("should not register existing user", async () => {
    sandbox.stub(user, "findOne").resolves({ email: "test@test.com" });

    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test", email: "test@test.com", password: "123456" });

    expect(res.status).to.equal(400);
    expect(res.body).to.have.property("message", "User Already Exist");
  });

  it("should fail login if user not exist", async () => {
    sandbox.stub(user, "findOne").resolves(null);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nouser@test.com", password: "123456" });

    expect(res.status).to.equal(400);
    expect(res.body).to.have.property("message", "User not exist");
  });

  it("should fail login if password mismatch", async () => {
    sandbox.stub(user, "findOne").resolves({ email: "test@test.com", password: "hashed" });
    sandbox.stub(bcrypt, "compare").resolves(false);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test@test.com", password: "wrong" });

    expect(res.status).to.equal(400);
    expect(res.body).to.have.property("message", "invalid Credentails");
  });
});
