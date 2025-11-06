import * as chai from 'chai';
import sinon from "sinon";
import User from "../models/user.js";
import app from "../server.js";
import * as userController from "../controllers/userController.js";

const { expect } = chai;

describe("User Controller", () => {
  let req, res, sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    req = { user: { _id: "123" }, body: {} };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub(),
    };
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("should get user profile successfully", async () => {
    // Fix: mock should support .select()
    sandbox.stub(User, "findById").returns({
      select: sinon.stub().resolves({ _id: "123", name: "Test", email: "test@test.com" }),
    });

    await userController.getUserProfile(req, res);
    expect(res.json.calledOnce).to.be.true;
  });

  it("should update user profile successfully", async () => {
    const saveStub = sandbox.stub().resolves({
      _id: "123",
      name: "Updated",
      email: "updated@test.com",
    });
    sandbox.stub(User, "findById").resolves({
      name: "Old",
      email: "old@test.com",
      save: saveStub,
    });
    req.body = { name: "Updated", email: "updated@test.com" };

    await userController.updateUserProfile(req, res);
    expect(res.json.calledOnce).to.be.true;
  });

  it("should return error if user not found during update", async () => {
    sandbox.stub(User, "findById").resolves(null);
    try {
      await userController.updateUserProfile(req, res);
    } catch (err) {
      expect(err.message).to.equal("User not found");
    }
  });
});
