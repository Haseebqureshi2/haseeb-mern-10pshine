import * as chai from 'chai';
import sinon from "sinon";
import Note from "../models/Note.js";
import app from "../server.js";
import * as noteController from "../controllers/noteController.js";

const { expect } = chai;

describe("Note Controller", () => {
  let req, res, sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    req = { user: { _id: "123" }, params: { id: "n1" }, body: { title: "T", content: "C" } };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub(),
    };
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("should get notes successfully", async () => {
    // Fix: Note.find().sort() chain mock
    sandbox.stub(Note, "find").returns({
      sort: sinon.stub().returns([{ title: "t1", content: "c1" }]),
    });

    await noteController.getNotes(req, res);
    expect(res.status.calledWith(200)).to.be.true;
    expect(res.json.calledOnce).to.be.true;
  });

  it("should create note successfully", async () => {
    sandbox.stub(Note, "create").resolves({ title: "t1", content: "c1" });
    await noteController.createNote(req, res);
    expect(res.status.calledWith(200)).to.be.true;
  });

  it("should fail to create note if title or content missing", async () => {
    req.body = {};
    await noteController.createNote(req, res);
    expect(res.status.calledWith(400)).to.be.true;
  });

  it("should return 404 if note not found during update", async () => {
    sandbox.stub(Note, "findById").resolves(null);
    await noteController.updateNote(req, res);
    expect(res.status.calledWith(404)).to.be.true;
  });
});
