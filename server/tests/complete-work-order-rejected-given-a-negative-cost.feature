Feature: Work Order Costs

  Scenario: Given a scheduled work order, When the ConstrWorker completes it with a negative labour cost or a negative materials cost, Then the request is refused and no Work Order Completed is recorded.
    Given a scheduled work order
    When the ConstrWorker completes it with a negative labour cost or a negative materials cost
    Then the request is refused and no Work Order Completed is recorded
