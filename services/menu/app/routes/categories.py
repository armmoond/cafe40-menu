"""Category endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from .. import crud, schemas
from ..dependencies import get_db_session

router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("/", response_model=list[schemas.CategoryRead])
async def list_categories(session: AsyncSession = Depends(get_db_session)):
    return await crud.list_categories(session)


@router.post(
    "/",
    response_model=schemas.CategoryRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_category(
    payload: schemas.CategoryCreate,
    session: AsyncSession = Depends(get_db_session),
):
    return await crud.create_category(session, payload)


@router.get("/{category_id}", response_model=schemas.CategoryRead)
async def retrieve_category(
    category_id: int,
    session: AsyncSession = Depends(get_db_session),
):
    category = await crud.get_category(session, category_id)
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    return category


@router.put("/{category_id}", response_model=schemas.CategoryRead)
async def update_category(
    category_id: int,
    payload: schemas.CategoryUpdate,
    session: AsyncSession = Depends(get_db_session),
):
    category = await crud.get_category(session, category_id)
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    return await crud.update_category(session, category, payload)


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT, response_model=None)
async def delete_category(
    category_id: int,
    session: AsyncSession = Depends(get_db_session),
) -> Response:
    category = await crud.get_category(session, category_id)
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    await crud.delete_category(session, category)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

