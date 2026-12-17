Feature: Work Order Costs

  Scenario: Given a scheduled work order, When the ConstrWorker completes it without a cost or with a cost that is not an amount, Then the request is refused and no Work Order Completed is recorded.
    Given a scheduled work order
    When the ConstrWorker completes it without a cost or with a cost that is not an amount
    Then the request is refused and no Work Order Completed is recorded
