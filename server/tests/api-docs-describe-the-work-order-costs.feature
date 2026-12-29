Feature: Work Order Costs API Docs

  Scenario: Given the work order and renovation case cost endpoints the API serves, When a developer opens the API docs at /api/docs, Then each is described, with the work order costs, the renovation case budget and how many cases are over budget.
    Given the work order and renovation case cost endpoints the API serves
    When a developer opens the API docs at /api/docs
    Then each is described, with the work order costs, the renovation case budget and how many cases are over budget
