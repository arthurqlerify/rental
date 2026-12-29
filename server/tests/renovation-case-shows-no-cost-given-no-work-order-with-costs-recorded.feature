Feature: Renovation Case Budget

  Scenario: Given renovation cases with an estimate but no work order, only work orders not completed yet, or a work order completed before costs were recorded, When the PropertyMgr views the renovation cases, Then they show the estimate but no cost and no difference, and none is marked as over budget.
    Given renovation cases with an estimate but no work order, only work orders not completed yet, or a work order completed before costs were recorded
    When the PropertyMgr views the renovation cases
    Then they show the estimate but no cost and no difference, and none is marked as over budget
